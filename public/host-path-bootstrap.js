(function () {
  try {
    var map = {
      "help.atokata.my.id": "/help",
      "walkthruism.atokata.my.id": "/walkthruism",
      "botforge.atokata.my.id": "/botforge",
    };
    var host = (location.hostname || "").toLowerCase();
    var prefix = map[host];
    if (!prefix) return;
    var path = location.pathname || "/";
    if (path === prefix || path.indexOf(prefix + "/") === 0) return;
    if (path.indexOf("/__") === 0 || path.indexOf("/api") === 0 || path.indexOf("/assets") === 0) return;
    var next =
      path === "/" || path === ""
        ? prefix
        : prefix + (path.charAt(0) === "/" ? path : "/" + path);
    history.replaceState(null, "", next + location.search + location.hash);
  } catch (e) {}
})();
