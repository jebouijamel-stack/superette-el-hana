package tn.elhana.superette;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

/** Widget « Raccourcis » : 4 boutons qui ouvrent directement un écran de l'application (elhana://ecran). */
public class WidgetRaccourcis extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_raccourcis);
            lien(c, v, R.id.w_verif, "verif", 1);
            lien(c, v, R.id.w_saisie, "saisie", 2);
            lien(c, v, R.id.w_ajout, "ajout", 3);
            lien(c, v, R.id.w_sync, "sync", 4);
            m.updateAppWidget(id, v);
        }
    }

    private static void lien(Context c, RemoteViews v, int vue, String ecran, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://" + ecran), c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(vue, PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
}
