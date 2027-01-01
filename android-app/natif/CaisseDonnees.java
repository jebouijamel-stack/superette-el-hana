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
import java.util.Map;
import java.util.TreeMap;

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

    /** Le widget remplit toujours la journée PRÉCÉDENTE : le 01/01 on remplit le 31/12. */
    static Date veille() { Calendar k = Calendar.getInstance(); k.add(Calendar.DAY_OF_MONTH, -1); return k.getTime(); }

    /** Une journée notée ; g = gain exact calculé par l'application (-1 : pas connu). */
    private static class Jour { long e, a; final int[] p = {-1, -1}; final long[] ac = {0, 0}, s = {0, 0}, g = {-1, -1}; }

    /** État de la journée d : ce que l'application a écrit, puis les saisies du widget qu'elle n'a pas encore reprises. */
    static CaisseDonnees lire(File dir, Date d) {
        CaisseDonnees c = new CaisseDonnees();
        c.jour = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d);
        JSONObject o = null;
        try { o = new JSONObject(texte(new File(dir, ETAT))); } catch (Exception x) { /* application pas encore ouverte */ }
        JSONArray l = o == null ? null : o.optJSONArray("o");
        TreeMap<String, Jour> js = new TreeMap<>();
        if (o != null) {
            c.cache = o.optBoolean("cache", false); c.wid = o.optLong("wid", 0);
            JSONArray q = o.optJSONArray("js");
            if (q == null) q = new JSONArray().put(o); // fichier de la version 1.7.1 : une seule journée
            for (int k = 0; k < q.length(); k++) {
                JSONObject z = q.optJSONObject(k);
                if (z == null) continue;
                Jour t = new Jour(); t.e = z.optLong("e", 0); t.a = z.optLong("a", 0);
                JSONArray w = z.optJSONArray("o");
                for (int i = 0; i < 2; i++) {
                    JSONObject x = w == null ? null : w.optJSONObject(i);
                    if (x != null) { t.p[i] = x.optInt("p", -1); t.ac[i] = x.optLong("a", 0); t.s[i] = x.optLong("s", 0); t.g[i] = x.optLong("g", -1); }
                }
                js.put(z.optString("jour"), t);
            }
        }
        for (int i = 0; i < 2; i++) {
            JSONObject w = l == null ? null : l.optJSONObject(i);
            if (w != null) { c.nom[i] = w.optString("n", c.nom[i]); c.avant[i] = w.optLong("avant", 0); }
        }
        JSONArray q = saisies(dir, SAISIES);
        for (int k = 0; k < q.length(); k++) {
            JSONObject s = q.optJSONObject(k);
            if (s == null || s.optLong("id", 0) <= c.wid) continue;
            Jour t = js.get(s.optString("j"));
            if (t == null) js.put(s.optString("j"), t = new Jour());
            appliquer(t, s.optString("c"), s.optLong("v", 0));
        }
        for (Map.Entry<String, Jour> x : js.headMap(c.jour).entrySet()) { c.poser(l, x.getKey(), x.getValue()); c.avancer(); }
        c.poser(l, c.jour, js.containsKey(c.jour) ? js.get(c.jour) : new Jour());
        return c;
    }

    private void poser(JSONArray l, String j, Jour t) {
        gains(l, j); e = t.e; a = t.a;
        for (int i = 0; i < 2; i++) { p[i] = t.p[i]; ac[i] = t.ac[i]; paye[i] = t.s[i]; if (p[i] == 1 && t.g[i] >= 0) gain[i] = t.g[i]; }
    }

    private void avancer() {
        for (int i = 0; i < 2; i++) { avant[i] = reste(i); p[i] = -1; ac[i] = 0; paye[i] = 0; }
    }

    private static void appliquer(Jour t, String c, long v) {
        if ("e".equals(c)) t.e = v;
        else if ("a".equals(c)) t.a = v;
        else if (c.length() == 2 && (c.charAt(1) == '0' || c.charAt(1) == '1')) {
            int i = c.charAt(1) - '0';
            if (c.charAt(0) == 'p') { if (v != t.p[i]) t.g[i] = -1; t.p[i] = (int) v; } else if (c.charAt(0) == '+') t.ac[i] += v;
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

    static JSONArray saisies(File dir, String nom) {
        try { return new JSONObject(texte(new File(dir, nom))).getJSONArray("l"); } catch (Exception x) { return new JSONArray(); }
    }

    /** Ajoute des saisies { champ, valeur } pour la journée d ; écrit un fichier complet puis le renomme. */
    static synchronized void ajouter(File dir, Date d, Object[][] v) throws Exception {
        CaisseDonnees c = lire(dir, d);
        JSONArray av = saisies(dir, SAISIES), l = new JSONArray();
        long id = Math.max(System.currentTimeMillis(), c.wid + 1);
        for (int k = 0; k < av.length(); k++) {
            JSONObject s = av.getJSONObject(k);
            id = Math.max(id, s.optLong("id", 0) + 1);
            if (s.optLong("id", 0) > c.wid) l.put(s);
        }
        for (Object[] x : v) l.put(new JSONObject().put("id", id++).put("j", c.jour).put("c", x[0]).put("v", ((Number) x[1]).longValue()));
        ecrire(dir, SAISIES, l);
    }

    static void ecrire(File dir, String nom, JSONArray l) throws Exception {
        File t = new File(dir, nom + ".tmp");
        try (FileOutputStream s = new FileOutputStream(t)) { s.write(new JSONObject().put("l", l).toString().getBytes("UTF-8")); s.getFD().sync(); }
        if (!t.renameTo(new File(dir, nom))) throw new Exception("écriture impossible");
    }

    static String texte(File f) throws Exception {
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
