package tn.elhana.superette;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.GregorianCalendar;
import java.util.Locale;

/** Données du widget « Feuille de caisse ». Montants en millimes.
    caisse_widget.json : état écrit par l'application (kxWidget) ; « wid » = dernière saisie du widget déjà reprise.
    caisse_saisies.json : saisies faites depuis le widget, reprises par l'application à son ouverture (kxImport).
    Une saisie n'est jamais comptée deux fois : seules celles dont le numéro dépasse « wid » s'ajoutent à l'état. */
class CaisseDonnees {
    static final String ETAT = "caisse_widget.json", SAISIES = "caisse_saisies.json";
    String jour;
    boolean cache;
    long e, a, wid;
    final String[] nom = {"Ouvrier 1", "Ouvrier 2"};
    final int[] p = {-1, -1};                 // 1 présent, 0 absent, -1 pas noté
    final long[] ac = {0, 0}, avant = {0, 0}, paye = {0, 0}, gain = {0, 0};

    long reste(int i) { return avant[i] + (p[i] == 1 ? gain[i] : 0) - ac[i] - paye[i]; }

    static CaisseDonnees lire(File dir, Date d) {
        CaisseDonnees c = new CaisseDonnees();
        c.jour = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d);
        JSONObject o = null;
        try { o = new JSONObject(texte(new File(dir, ETAT))); } catch (Exception x) { /* application pas encore ouverte */ }
        String j = o == null ? c.jour : o.optString("jour", c.jour);
        JSONArray l = o == null ? null : o.optJSONArray("o");
        if (o != null) { c.cache = o.optBoolean("cache", false); c.wid = o.optLong("wid", 0); c.e = o.optLong("e", 0); c.a = o.optLong("a", 0); }
        for (int i = 0; i < 2; i++) {
            JSONObject w = l == null ? null : l.optJSONObject(i);
            if (w == null) continue;
            c.nom[i] = w.optString("n", c.nom[i]); c.avant[i] = w.optLong("avant", 0); c.p[i] = w.optInt("p", -1); c.ac[i] = w.optLong("a", 0); c.paye[i] = w.optLong("s", 0);
        }
        c.gains(l, j);
        JSONArray q = saisies(dir);
        // les saisies d'un jour passé sont d'abord comptées dans leur jour, puis on avance jusqu'à aujourd'hui
        for (int k = 0; k < q.length(); k++) {
            JSONObject s = q.optJSONObject(k);
            if (s == null || s.optLong("id", 0) <= c.wid) continue;
            String sj = s.optString("j");
            if (sj.compareTo(j) > 0) { c.avancer(); j = sj; c.gains(l, j); }
            if (!sj.equals(j)) continue;
            c.appliquer(s.optString("c"), s.optLong("v", 0));
        }
        if (c.jour.compareTo(j) > 0) { c.avancer(); c.gains(l, c.jour); }
        return c;
    }

    private void avancer() {
        e = 0; a = 0;
        for (int i = 0; i < 2; i++) { avant[i] = reste(i); p[i] = -1; ac[i] = 0; paye[i] = 0; }
    }

    private void appliquer(String c, long v) {
        if ("e".equals(c)) e = v;
        else if ("a".equals(c)) a = v;
        else if (c.length() == 2 && (c.charAt(1) == '0' || c.charAt(1) == '1')) {
            int i = c.charAt(1) - '0';
            if (c.charAt(0) == 'p') p[i] = (int) v; else if (c.charAt(0) == '+') ac[i] += v;
        }
    }

    /** Une journée = salaire du mois / nombre de jours du mois. */
    private void gains(JSONArray l, String j) {
        int an = Integer.parseInt(j.substring(0, 4)), m = Integer.parseInt(j.substring(5, 7));
        int nb = new GregorianCalendar(an, m - 1, 1).getActualMaximum(Calendar.DAY_OF_MONTH);
        for (int i = 0; i < 2; i++) {
            long s = 0;
            JSONObject w = l == null ? null : l.optJSONObject(i);
            JSONArray h = w == null ? null : w.optJSONArray("sal");
            for (int k = 0; h != null && k < h.length(); k++) {
                JSONObject z = h.optJSONObject(k);
                if (z != null && (k == 0 || z.optString("d").compareTo(j) <= 0)) s = z.optLong("s", 0);
            }
            gain[i] = Math.round((double) s / nb);
        }
    }

    private static JSONArray saisies(File dir) {
        try { return new JSONObject(texte(new File(dir, SAISIES))).getJSONArray("l"); } catch (Exception x) { return new JSONArray(); }
    }

    /** Ajoute des saisies { champ, valeur } pour aujourd'hui ; écrit un fichier complet puis le renomme. */
    static synchronized void ajouter(File dir, Date d, Object[][] v) throws Exception {
        CaisseDonnees c = lire(dir, d);
        JSONArray av = saisies(dir), l = new JSONArray();
        long id = Math.max(d.getTime(), c.wid + 1);
        for (int k = 0; k < av.length(); k++) {
            JSONObject s = av.getJSONObject(k);
            id = Math.max(id, s.optLong("id", 0) + 1);
            if (s.optLong("id", 0) > c.wid) l.put(s);
        }
        for (Object[] x : v) l.put(new JSONObject().put("id", id++).put("j", c.jour).put("c", x[0]).put("v", ((Number) x[1]).longValue()));
        File t = new File(dir, SAISIES + ".tmp");
        try (FileOutputStream s = new FileOutputStream(t)) { s.write(new JSONObject().put("l", l).toString().getBytes("UTF-8")); s.getFD().sync(); }
        if (!t.renameTo(new File(dir, SAISIES))) throw new Exception("écriture impossible");
    }

    private static String texte(File f) throws Exception {
        try (FileInputStream s = new FileInputStream(f)) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] t = new byte[4096]; int n;
            while ((n = s.read(t)) > 0) b.write(t, 0, n);
            return b.toString("UTF-8");
        }
    }

    /** « 1 234,500 » ; */
    static String montant(long v) {
        long x = Math.abs(v); String s = String.valueOf(x / 1000); StringBuilder b = new StringBuilder();
        for (int i = 0; i < s.length(); i++) { if (i > 0 && (s.length() - i) % 3 == 0) b.append('\u00a0'); b.append(s.charAt(i)); }
        return (v < 0 ? "−" : "") + b + String.format(Locale.US, ",%03d", x % 1000);
    }

    /** vide → null ; illisible → -1 */
    static Long nombre(String t) {
        t = t.replaceAll("[\\s\\u00a0\\u202f]", "");
        if (t.isEmpty()) return null;
        if (t.contains(",") && t.contains(".")) t = t.replace(".", "");
        t = t.replace(',', '.');
        if (!t.matches("\\d{1,9}(\\.\\d{0,3})?|\\.\\d{1,3}")) return -1L;
        int k = t.indexOf('.'); String a = k < 0 ? t : t.substring(0, k), b = k < 0 ? "" : t.substring(k + 1);
        return (a.isEmpty() ? 0 : Long.parseLong(a)) * 1000 + Long.parseLong((b + "000").substring(0, 3));
    }
}
