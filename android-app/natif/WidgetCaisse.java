package tn.elhana.superette;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Widget « Feuille de caisse » : espèces et achats de la journée précédente, reste à payer des 2 ouvriers ; chaque case ouvre une petite fenêtre de saisie.
    Les montants viennent de CaisseDonnees. */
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
        Date d = CaisseDonnees.veille();
        v.setTextViewText(R.id.wc_date, new SimpleDateFormat("EEE d MMM", Locale.FRANCE).format(d));
        CaisseDonnees o = CaisseDonnees.lire(c.getFilesDir(), d);
        v.setTextViewText(R.id.wc_esp_v, o.e == 0 ? "À remplir" : o.cache ? "Enregistré" : CaisseDonnees.montant(o.e));
        v.setTextViewText(R.id.wc_ach_v, o.a == 0 ? "À remplir" : o.cache ? "Enregistré" : CaisseDonnees.montant(o.a));
        v.setTextViewText(R.id.wc_o1_n, o.nom[0]); v.setTextViewText(R.id.wc_o1_v, o.cache ? "•••" : CaisseDonnees.montant(o.reste(0)));
        v.setTextViewText(R.id.wc_o2_n, o.nom[1]); v.setTextViewText(R.id.wc_o2_v, o.cache ? "•••" : CaisseDonnees.montant(o.reste(1)));
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://caisse"), c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.wc_racine, PendingIntent.getActivity(c, 11, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        saisie(c, v, R.id.wc_esp, "esp", 21);
        saisie(c, v, R.id.wc_ach, "ach", 22);
        saisie(c, v, R.id.wc_o1, "o1", 23);
        saisie(c, v, R.id.wc_o2, "o2", 24);
        return v;
    }

    /** Une case du widget ouvre la petite fenêtre de saisie, pas toute l'application. */
    private static void saisie(Context c, RemoteViews v, int vue, String champ, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://saisie/" + champ), c, SaisieCaisse.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        v.setOnClickPendingIntent(vue, PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
