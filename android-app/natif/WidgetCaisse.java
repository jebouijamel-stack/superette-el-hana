package tn.elhana.superette;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Widget « Feuille de caisse » : espèces et achats du jour, reste à payer des 2 ouvriers ; chaque case ouvre son champ.
    Les montants viennent du petit fichier caisse_widget.json écrit par l'application (kxWidget dans app.js). */
public class WidgetCaisse extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, vue(c));
    }

    /** Appelé quand on quitte l'application : le widget montre tout de suite les nouveaux montants. */
    static void maj(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (m == null) return;
            int[] ids = m.getAppWidgetIds(new ComponentName(c, WidgetCaisse.class));
            for (int id : ids) m.updateAppWidget(id, vue(c));
        } catch (Exception e) { /* le widget ne doit jamais gêner l'application */ }
    }

    private static RemoteViews vue(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_caisse);
        Date d = new Date();
        v.setTextViewText(R.id.wc_date, new SimpleDateFormat("EEE d MMM", Locale.FRANCE).format(d));
        String e = "À remplir", a = "À remplir", r1 = "—", r2 = "—", n1 = "Ouvrier 1", n2 = "Ouvrier 2";
        try {
            JSONObject o = new JSONObject(lire(new File(c.getFilesDir(), "caisse_widget.json")));
            boolean cache = o.optBoolean("cache", false);
            if (new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d).equals(o.optString("jour"))) {
                e = cache ? "Enregistré" : o.optString("e", e);
                a = cache ? "Enregistré" : o.optString("a", a);
            }
            JSONArray l = o.getJSONArray("o");
            n1 = l.getJSONObject(0).optString("n", n1); r1 = cache ? "•••" : l.getJSONObject(0).optString("r", r1);
            n2 = l.getJSONObject(1).optString("n", n2); r2 = cache ? "•••" : l.getJSONObject(1).optString("r", r2);
        } catch (Exception x) { /* rien d'enregistré pour le moment */ }
        v.setTextViewText(R.id.wc_esp_v, e); v.setTextViewText(R.id.wc_ach_v, a);
        v.setTextViewText(R.id.wc_o1_n, n1); v.setTextViewText(R.id.wc_o1_v, r1);
        v.setTextViewText(R.id.wc_o2_n, n2); v.setTextViewText(R.id.wc_o2_v, r2);
        lien(c, v, R.id.wc_racine, "caisse", 11);
        lien(c, v, R.id.wc_esp, "caisseesp", 12);
        lien(c, v, R.id.wc_ach, "caisseach", 13);
        lien(c, v, R.id.wc_o1, "caisseun", 14);
        lien(c, v, R.id.wc_o2, "caissedeux", 15);
        return v;
    }

    private static String lire(File f) throws Exception {
        try (FileInputStream s = new FileInputStream(f)) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] t = new byte[2048]; int n;
            while ((n = s.read(t)) > 0) b.write(t, 0, n);
            return b.toString("UTF-8");
        }
    }

    private static void lien(Context c, RemoteViews v, int vue, String ecran, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://" + ecran), c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(vue, PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
