package tn.elhana.superette;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Petite fenêtre ouverte par une case du widget : on remplit sans ouvrir toute la feuille de caisse. */
public class SaisieCaisse extends Activity {
    private CaisseDonnees d;
    private int ouvrier = -1, presence = -1;
    private boolean achats;
    private EditText champ;
    private Date jour; // fixé à l'ouverture : ne change pas si minuit passe

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.saisie_caisse);
        Uri u = getIntent().getData();
        String c = u == null ? "" : String.valueOf(u.getLastPathSegment());
        achats = "ach".equals(c);
        if ("o1".equals(c)) ouvrier = 0; else if ("o2".equals(c)) ouvrier = 1;
        champ = findViewById(R.id.sc_champ);
        jour = b == null ? CaisseDonnees.veille() : new Date(b.getLong("j"));
        d = CaisseDonnees.lire(getFilesDir(), jour);
        ((TextView) findViewById(R.id.sc_date)).setText(new SimpleDateFormat("EEE d MMM yyyy", Locale.FRANCE).format(jour));
        if (ouvrier < 0) {
            texte(R.id.sc_titre, achats ? "Achats" : "Espèces");
            texte(R.id.sc_label, "Montant de cette journée (DT)");
            findViewById(R.id.sc_presence).setVisibility(View.GONE);
            findViewById(R.id.sc_reste).setVisibility(View.GONE);
            long v = achats ? d.a : d.e;
            if (b == null && v > 0) champ.setText(CaisseDonnees.montant(v).replace("\u00a0", ""));
            champ.selectAll();
        } else {
            presence = b == null ? d.p[ouvrier] : b.getInt("p", d.p[ouvrier]);
            texte(R.id.sc_titre, d.nom[ouvrier]);
            texte(R.id.sc_label, d.ac[ouvrier] > 0 ? "Nouvel acompte (déjà pris ce jour : " + CaisseDonnees.montant(d.ac[ouvrier]) + ")" : "Acompte (DT)");
            findViewById(R.id.sc_present).setOnClickListener(v -> { presence = 1; dessiner(); });
            findViewById(R.id.sc_absent).setOnClickListener(v -> { presence = 0; dessiner(); });
            champ.addTextChangedListener(new TextWatcher() {
                @Override public void beforeTextChanged(CharSequence s, int a, int n, int m) { }
                @Override public void onTextChanged(CharSequence s, int a, int n, int m) { }
                @Override public void afterTextChanged(Editable s) { dessiner(); }
            });
            dessiner();
        }
        champ.setOnEditorActionListener((v, a, e) -> { if (a == EditorInfo.IME_ACTION_DONE) { enregistrer(); return true; } return false; });
        champ.requestFocus();
        findViewById(R.id.sc_annuler).setOnClickListener(v -> finish());
        findViewById(R.id.sc_ok).setOnClickListener(v -> enregistrer());
        findViewById(R.id.sc_tout).setOnClickListener(v -> {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://caisse"), this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP));
            finish();
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putInt("p", presence); b.putLong("j", jour.getTime()); }

    private void texte(int id, String t) { ((TextView) findViewById(id)).setText(t); }

    private void dessiner() {
        bouton(R.id.sc_present, presence == 1); bouton(R.id.sc_absent, presence == 0);
        Long v = CaisseDonnees.nombre(champ.getText().toString());
        long r = d.reste(ouvrier) + ((presence == 1 ? 1 : 0) - (d.p[ouvrier] == 1 ? 1 : 0)) * d.gain[ouvrier] - (v == null || v < 0 ? 0 : v);
        texte(R.id.sc_reste, d.cache ? "Montants cachés" : (r < 0 ? "Acompte en trop : " : "Reste à payer : ") + CaisseDonnees.montant(Math.abs(r)) + " DT");
    }

    private void bouton(int id, boolean on) {
        TextView t = findViewById(id);
        t.setBackgroundResource(on ? R.drawable.w_btn_noir : R.drawable.w_btn);
        t.setTextColor(on ? 0xFFFFFFFF : 0xFF2B2B2B);
        t.setSelected(on);
    }

    private void enregistrer() {
        Long v = CaisseDonnees.nombre(champ.getText().toString());
        if (v != null && v < 0) { dire("Montant invalide : écrivez par exemple 145,500"); return; }
        try {
            Object[][] l;
            if (ouvrier < 0) {
                if (v == null) { dire("Entrez un montant"); return; }
                l = new Object[][]{{achats ? "a" : "e", v}};
            } else {
                boolean pr = presence >= 0 && presence != d.p[ouvrier], ac = v != null && v > 0;
                if (!pr && !ac) { if (presence < 0) dire("Touchez Présent ou Absent, ou entrez un acompte"); else finish(); return; }
                Object[] x = {"p" + ouvrier, presence}, y = {"+" + ouvrier, v};
                l = pr && ac ? new Object[][]{x, y} : new Object[][]{pr ? x : y};
            }
            CaisseDonnees.ajouter(getFilesDir(), jour, l);
        } catch (Exception e) { dire("Non enregistré : " + e.getMessage()); return; }
        WidgetCaisse.maj(getApplicationContext());
        dire("Enregistré");
        finish();
    }

    private void dire(String t) { Toast.makeText(getApplicationContext(), t, Toast.LENGTH_SHORT).show(); }
}
