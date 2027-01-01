package tn.elhana.superette;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Données du widget « Bon de commande ». Quantités en millièmes (12 → 12000).
    bon_widget.json : liste écrite par l'application (bnWidget) ; « wid » = dernière saisie du widget déjà reprise.
    bon_saisies.json : saisies du widget, reprises par l'application (bnReprise), jamais comptées deux fois.
    bon_noms.json : noms des produits, pour les propositions. Mêmes règles que bnAppliquer dans app.js. */
class BonDonnees {
    static final String ETAT = "bon_widget.json", SAISIES = "bon_saisies.json", NOMS = "bon_noms.json";
    static final long MAXI = 99999000L;

    static class Ligne { final String n; long q; Ligne(String n, long q) { this.n = n; this.q = q; } }

    final List<Ligne> l = new ArrayList<>();
    long wid;

    static String cle(String s) {
        return Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}+", "").toLowerCase(Locale.ROOT).replaceAll("[\\s\\u00a0\\u202f]+", " ").trim();
    }

    Ligne trouver(String n) {
        String k = cle(n);
        for (Ligne x : l) if (cle(x.n).equals(k)) return x;
        return null;
    }

    private void appliquer(String c, String n, long v) {
        Ligne x = trouver(n);
        if ("=".equals(c) && v == 0) { if (x != null) l.remove(x); return; }
        if (v <= 0 || cle(n).isEmpty()) return;
        if (x == null) l.add(new Ligne(n, Math.min(MAXI, v)));
        else x.q = Math.min(MAXI, "+".equals(c) ? x.q + v : v);
    }

    static BonDonnees lire(File dir) {
        BonDonnees b = new BonDonnees();
        try {
            JSONObject o = new JSONObject(CaisseDonnees.texte(new File(dir, ETAT)));
            b.wid = o.optLong("wid", 0);
            JSONArray a = o.getJSONArray("l");
            for (int i = 0; i < a.length(); i++) b.l.add(new Ligne(a.getJSONObject(i).getString("n"), a.getJSONObject(i).getLong("q")));
        } catch (Exception x) { /* application pas encore ouverte */ }
        JSONArray s = CaisseDonnees.saisies(dir, SAISIES);
        for (int i = 0; i < s.length(); i++) {
            JSONObject x = s.optJSONObject(i);
            if (x != null && x.optLong("id", 0) > b.wid) b.appliquer(x.optString("c"), x.optString("n"), x.optLong("v", 0));
        }
        return b;
    }

    /** c : "+" ajoute la quantité, "=" la remplace (0 enlève l'article). */
    static synchronized void ajouter(File dir, String c, String n, long v) throws Exception {
        long wid = lire(dir).wid, id = Math.max(System.currentTimeMillis(), wid + 1);
        JSONArray av = CaisseDonnees.saisies(dir, SAISIES), l = new JSONArray();
        for (int k = 0; k < av.length(); k++) {
            JSONObject s = av.getJSONObject(k);
            id = Math.max(id, s.optLong("id", 0) + 1);
            if (s.optLong("id", 0) > wid) l.put(s);
        }
        l.put(new JSONObject().put("id", id).put("c", c).put("n", n).put("v", v));
        CaisseDonnees.ecrire(dir, SAISIES, l);
    }

    static List<String> noms(File dir) {
        List<String> r = new ArrayList<>();
        try { JSONArray a = new JSONArray(CaisseDonnees.texte(new File(dir, NOMS))); for (int i = 0; i < a.length(); i++) r.add(a.getString(i)); } catch (Exception x) { /* pas de catalogue */ }
        return r;
    }

    /** Morceaux de mots, dans n'importe quel ordre, sans tenir compte des accents ; les noms qui commencent pareil d'abord. */
    static List<String> proposer(List<String> noms, String q, int max) {
        List<String> debut = new ArrayList<>(), suite = new ArrayList<>();
        String k = cle(q);
        if (k.length() < 2) return debut;
        String[] m = k.split(" ");
        for (String n : noms) {
            String c = cle(n);
            boolean ok = true;
            for (String x : m) if (!c.contains(x)) { ok = false; break; }
            if (!ok) continue;
            if (c.startsWith(m[0])) { debut.add(n); if (debut.size() >= max) break; } else if (suite.size() < max) suite.add(n);
        }
        for (String n : suite) if (debut.size() < max) debut.add(n);
        return debut;
    }

    /** 12000 → « 12 » ; 1500 → « 1,5 » */
    static String quantite(long v) {
        String s = v / 1000 + String.format(Locale.US, ",%03d", v % 1000);
        return s.replaceAll(",?0+$", "").isEmpty() || v % 1000 == 0 ? String.valueOf(v / 1000) : s.replaceAll("0+$", "");
    }
}
