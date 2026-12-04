/* SportingBrain shared scores: county tables and club codes.
   Switch the live tables on by pasting the Google Apps Script web app URL below (see docs/sb-scores-apps-script.gs).
   With no URL the games keep each player's totals on their own device. */
(function(){
var ENDPOINT='';
function day(){var d=new Date(),p=function(n){return n<10?'0'+n:''+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function clean(g){return String(g||'').replace(/[^A-Za-z0-9 '\-]/g,'').trim().slice(0,24)}
window.SBScores={
 live:function(){return !!ENDPOINT},
 day:day,
 clean:clean,
 post:function(game,group,v){if(!ENDPOINT)return;group=clean(group);v=Math.max(0,Math.min(60,v|0));if(!group||!v)return;
  try{fetch(ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify({game:game,group:group,v:v,day:day()})})}catch(e){}},
 table:function(game,group){if(!ENDPOINT)return Promise.resolve(null);
  var u=ENDPOINT+'?game='+encodeURIComponent(game)+'&day='+day()+(group?'&group='+encodeURIComponent(clean(group)):'');
  return fetch(u).then(function(r){return r.json()}).then(function(j){return j&&j.rows||null}).catch(function(){return null})}
};
})();
