(function () {
  if (typeof L === 'undefined' || typeof map === 'undefined' || typeof getGeoFill === 'undefined') {
    return;
  }

  var legend = L.control({ position: 'bottomright' });
  legend.onAdd = function () {
    var div = L.DomUtil.create('div', 'info legend');
    var classes = [
      { label: 'Protected',            color: getGeoFill('Protected') },
      { label: 'Development',          color: getGeoFill('Development') },
      { label: 'Limited Development',  color: getGeoFill('Limited Development') },
      { label: 'Research',             color: getGeoFill('Research') }
    ];

    var html = '' +
      '<div style="padding:8px;background:#fff;border:1px solid #ccc;border-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,0.3);font:12px/1.2 Arial,sans-serif;">' +
      '<div style="font-weight:bold;margin-bottom:6px;">Legend</div>' +
      '<div style="margin-bottom:6px;">Geothermal Systems</div>';

    classes.forEach(function (c) {
      html += '<div><span style="display:inline-block;width:12px;height:12px;background:' + c.color + ';border:1px solid #333;margin-right:6px;"></span>' + c.label + '</div>';
    });

    html += '' +
      '<div style="margin-top:8px;margin-bottom:2px;">Heat Intensity</div>' +
      '<div style="height:10px;background:linear-gradient(to right, blue, cyan, lime, yellow, red);border:1px solid #333;"></div>' +
      '<div style="margin-top:8px;"><span style="display:inline-block;width:18px;height:2px;background:red;margin-right:6px;"></span>Fault Lines</div>' +
      '<div><span style="display:inline-block;width:18px;height:2px;background:orange;margin-right:6px;"></span>Transmission Lines</div>' +
      '</div>';

    div.innerHTML = html;
    return div;
  };

  legend.addTo(map);
})();

