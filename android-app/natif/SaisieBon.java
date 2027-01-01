package tn.elhana.superette;

import android.app.Activity;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import java.util.List;

/** Petite fenêtre du widget « Bon de commande » : ajouter des articles à la suite, ou corriger celui qu'on a touché. */
public class SaisieBon extends Activity {
    private static final int[] P = {R.id.sb_p1, R.id.sb_p2, R.id.sb_p3};
    private EditText nom, qte;
    private String modif;      // article touché dans la liste ; null : ajout
    private String choisi = ""; // proposition touchée : ne plus proposer
    private List<String> noms;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.saisie_bon);
        nom = findViewById(R.id.sb_nom); qte = findViewById(R.id.sb_qte);
        modif = getIntent().getStringExtra("n");
        noms = BonDonnees.noms(getFilesDir());
        findViewById(R.id.sb_moins).setOnClickListener(v -> pas(-1000));
        findViewById(R.id.sb_plus).setOnClickListener(v -> pas(1000));
        findViewById(R.id.sb_ok).setOnClickListener(v -> valider());
        qte.setOnEditorActionListener((v, a, e) -> { if (a == EditorInfo.IME_ACTION_DONE) { valider(); return true; } return false; });
        if (modif != null) {
            BonDonnees.Ligne x = BonDonnees.lire(getFilesDir()).trouver(modif);
            texte(R.id.sb_titre, modif);
            findViewById(R.id.sb_article).setVisibility(View.GONE);
            texte(R.id.sb_fermer, "Enlever"); texte(R.id.sb_ok, "Enregistrer");
            if (b == null) qte.setText(x == null ? "1" : BonDonnees.quantite(x.q));
            findViewById(R.id.sb_fermer).setOnClickListener(v -> ecrire("=", modif, 0));
            qte.requestFocus(); qte.selectAll();
            return;
        }
        findViewById(R.id.sb_fermer).setOnClickListener(v -> finish());
        for (int id : P) findViewById(id).setOnClickListener(v -> {
            choisi = ((TextView) v).getText().toString();
            nom.setText(choisi); nom.setSelection(nom.length());
            qte.requestFocus(); qte.selectAll();
        });
        nom.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int n, int m) { }
            @Override public void onTextChanged(CharSequence s, int a, int n, int m) { }
            @Override public void afterTextChanged(Editable s) { proposer(); }
        });
        if (b == null) qte.setText("1");
        nom.requestFocus();
        proposer();
    }

    private void texte(int id, String t) { ((TextView) findViewById(id)).setText(t); }

    private void proposer() {
        String t = nom.getText().toString();
        List<String> l = BonDonnees.proposer(noms, t.equals(choisi) ? "" : t, P.length);
        for (int i = 0; i < P.length; i++) {
            TextView v = findViewById(P[i]);
            v.setVisibility(i < l.size() ? View.VISIBLE : View.GONE);
            if (i < l.size()) v.setText(l.get(i));
        }
        BonDonnees.Ligne x = t.trim().isEmpty() ? null : BonDonnees.lire(getFilesDir()).trouver(t);
        if (!t.isEmpty()) texte(R.id.sb_info, x == null ? "" : "Déjà dans le bon : " + BonDonnees.quantite(x.q) + ". La quantité s’ajoute.");
    }

    private void pas(long d) {
        Long v = CaisseDonnees.nombre(qte.getText().toString());
        long n = (v == null || v < 0 ? 0 : v) + d;
        if (n > 0 && n <= BonDonnees.MAXI) { qte.setText(BonDonnees.quantite(n)); qte.setSelection(qte.length()); }
    }

    private void valider() {
        Long v = CaisseDonnees.nombre(qte.getText().toString());
        if (v == null || v <= 0 || v > BonDonnees.MAXI) { dire("Quantité invalide"); qte.requestFocus(); return; }
        String n = modif != null ? modif : nom.getText().toString().replaceAll("[\\s\\u00a0\\u202f]+", " ").trim();
        if (BonDonnees.cle(n).isEmpty()) { dire("Écrivez le nom de l’article"); nom.requestFocus(); return; }
        ecrire(modif != null ? "=" : "+", n, v);
    }

    private void ecrire(String c, String n, long v) {
        try { BonDonnees.ajouter(getFilesDir(), c, n, v); }
        catch (Exception e) { dire("Non enregistré : " + e.getMessage()); return; }
        WidgetBon.maj(getApplicationContext());
        if (modif != null) { dire(v == 0 ? "Article enlevé" : "Enregistré"); finish(); return; }
        // la fenêtre reste ouverte pour l'article suivant
        choisi = ""; nom.setText(""); qte.setText("1");
        texte(R.id.sb_info, "✓ Ajouté : " + n + " × " + BonDonnees.quantite(v));
        nom.requestFocus();
    }

    private void dire(String t) { Toast.makeText(getApplicationContext(), t, Toast.LENGTH_SHORT).show(); }
}
