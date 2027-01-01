package tn.elhana.superette;

import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import java.util.ArrayList;
import java.util.List;

/** Lignes du widget « Bon de commande » (liste qui défile sur l'écran d'accueil). */
public class ListeBon extends RemoteViewsService {
    @Override
    public RemoteViewsFactory onGetViewFactory(Intent i) { return new Lignes(getApplicationContext()); }

    private static class Lignes implements RemoteViewsFactory {
        private final Context c;
        private List<BonDonnees.Ligne> l = new ArrayList<>();

        Lignes(Context c) { this.c = c; }

        @Override public void onCreate() { }
        @Override public void onDestroy() { }
        @Override public void onDataSetChanged() { l = BonDonnees.lire(c.getFilesDir()).l; }
        @Override public int getCount() { return l.size(); }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int p) { return p; }
        @Override public boolean hasStableIds() { return false; }
        @Override public RemoteViews getLoadingView() { return null; }

        @Override
        public RemoteViews getViewAt(int p) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_bon_ligne);
            if (p < 0 || p >= l.size()) return v;
            BonDonnees.Ligne x = l.get(p);
            v.setTextViewText(R.id.wl_n, x.n);
            v.setTextViewText(R.id.wl_q, BonDonnees.quantite(x.q));
            v.setOnClickFillInIntent(R.id.wl_racine, new Intent().putExtra("n", x.n));
            return v;
        }
    }
}
