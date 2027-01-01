package tn.elhana.superette;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

/** Widget « Bon de commande » : la liste en cours, « + Ajouter » (petite fenêtre) et « Envoyer » (application). Toucher un article le corrige. */
public class WidgetBon extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { dessiner(c, m, ids); }

    /** Appelé après chaque saisie et quand on quitte l'application. */
    static void maj(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (m != null) dessiner(c, m, m.getAppWidgetIds(new ComponentName(c, WidgetBon.class)));
        } catch (Exception e) { /* le widget ne doit jamais gêner l'application */ }
    }

    private static void dessiner(Context c, AppWidgetManager m, int[] ids) {
        int nb = BonDonnees.lire(c.getFilesDir()).l.size();
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_bon);
            v.setTextViewText(R.id.wb_nb, nb == 0 ? "" : nb + (nb > 1 ? " articles" : " article"));
            v.setRemoteAdapter(R.id.wb_liste, new Intent(c, ListeBon.class));
            v.setEmptyView(R.id.wb_liste, R.id.wb_vide);
            int fixe = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
            int modele = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0); // le nom de l'article touché y est ajouté
            Intent ligne = new Intent(c, SaisieBon.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            v.setPendingIntentTemplate(R.id.wb_liste, PendingIntent.getActivity(c, 31, ligne, modele));
            Intent plus = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://saisie/bon"), c, SaisieBon.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            PendingIntent pp = PendingIntent.getActivity(c, 32, plus, fixe);
            v.setOnClickPendingIntent(R.id.wb_plus, pp);
            v.setOnClickPendingIntent(R.id.wb_vide, pp);
            v.setOnClickPendingIntent(R.id.wb_envoyer, appli(c, nb == 0 ? "bon" : "bonenvoi", 33));
            v.setOnClickPendingIntent(R.id.wb_haut, appli(c, "bon", 34));
            m.updateAppWidget(id, v);
        }
        m.notifyAppWidgetViewDataChanged(ids, R.id.wb_liste);
    }

    private static PendingIntent appli(Context c, String ecran, int code) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("elhana://" + ecran), c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
