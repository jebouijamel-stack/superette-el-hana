package tn.elhana.superette;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Widget « Feuille de caisse » : total du jour, reste à payer de chaque ouvrier, et 2 boutons.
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
        String total = "À remplir", n1 = "Ouvrier 1", n2 = "Ouvrier 2", r1 = "—", r2 = "—";
        boolean cache = false;
        try {
            JSONObject o = new JSONObject(lire(new File(c.getFilesDir(), "caisse_widget.json")));
            cache = o.optBoolean("cache", false);
            if (new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(d).equals(o.optString("jour"))) total = cache ? "Enregistré" : o.optString("total", total);
            JSONArray a = o.getJSONArray("o");
            n1 = a.getJSONObject(0).optString("n", n1); r1 = a.getJSONObject(0).optString("r", r1);
            n2 = a.getJSONObject(1).optString("n", n2); r2 = a.getJSONObject(1).optString("r", r2);
        } catch (Exception e) { /* rien d'enregistré pour le moment */ }
        v.setTextViewText(R.id.wc_total, total);
        v.setTextViewText(R.id.wc_n1, n1); v.setTextViewText(R.id.wc_r1, r1);
        v.setTextViewText(R.id.wc_n2, n2); v.setTextViewText(R.id.wc_r2, r2);
        v.setViewVisibility(R.id.wc_ouvriers, cache ? View.GONE : View.VISIBLE);
        lien(c, v, R.id.wc_racine, "caisse", 11);
        lien(c, v, R.id.wc_jour, "caisse", 12);
        lien(c, v, R.id.wc_mois, "caissemois", 13);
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
