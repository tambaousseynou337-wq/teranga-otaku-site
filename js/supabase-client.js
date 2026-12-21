(function () {
  var url = window.SUPABASE_URL;
  var key = window.SUPABASE_ANON_KEY;
  if (!url || !key || !window.supabase) {
    window.sb = null;
    return;
  }
  window.sb = window.supabase.createClient(url, key);
})();
