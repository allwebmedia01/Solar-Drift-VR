package com.allwebgroup.solardrift.offline;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.widget.*;
public class MainActivity extends Activity {
 private TextView status; private final Handler handler=new Handler(Looper.getMainLooper()); private int attempts;
 @Override public void onCreate(Bundle b){super.onCreate(b);LinearLayout box=new LinearLayout(this);box.setOrientation(1);box.setPadding(48,48,48,48);status=new TextView(this);status.setTextSize(20);status.setText("Solar Drift VR — Offline");box.addView(status);Button open=new Button(this);open.setText("Open offline VR");open.setOnClickListener(v->start());box.addView(open);Button stop=new Button(this);stop.setText("Stop local server");stop.setOnClickListener(v->{handler.removeCallbacksAndMessages(null);stopService(new Intent(this,LocalServer.class));status.setText("Stopped");});box.addView(stop);setContentView(box);start();}
 private void start(){handler.removeCallbacksAndMessages(null);attempts=0;startForegroundService(new Intent(this,LocalServer.class));status.setText("Preparing offline content...");handler.postDelayed(this::check,200);}
 private void check(){if(isFinishing())return;if(LocalServer.ready){status.setText("Offline content ready. Select Enter VR in browser.");Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse("http://127.0.0.1:8766/?offline=1&v=40-clean"));i.setPackage("com.oculus.browser");try{startActivity(i);}catch(ActivityNotFoundException e){i.setPackage(null);try{startActivity(i);}catch(ActivityNotFoundException x){status.setText("Open http://127.0.0.1:8766/ in Meta Quest Browser");}}}else if(++attempts<50){handler.postDelayed(this::check,200);}else status.setText("Local server could not start. Stop and retry.");}
 @Override protected void onDestroy(){handler.removeCallbacksAndMessages(null);super.onDestroy();}
}