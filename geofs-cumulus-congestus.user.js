// ==UserScript==
// @name         GeoFS Cumulus + Cumulus Congestus (Vertical Towers)
// @namespace    https://github.com
// @version      1.0
// @description  Adds towering volumetric Cumulus Congestus clouds (1.5km to 8.5km) alongside low Cumulus clouds in GeoFS.
// @author       patinickgpe-design
// @match        *://*about:sanitized*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function() {
    'use strict';

    var targetWindow = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

    function injectCongestusV2(orig) {
        return function(shader, source) {
            if (source && source.includes('vec2 toTop = raySphereIntersect(start, dir, cloudTopRadius);')) {
                source = source.replace(
                    'vec2 toTop = raySphereIntersect(start, dir, cloudTopRadius);',
                    'vec2 toTop = raySphereIntersect(start, dir, realPlanetRadius + 9500.0);'
                );
                source = source.replace('if (startHeight > cloudTop)', 'if (startHeight > 9500.0)');
                source = source.replace('cloudTop_radius = cloudBase_radius + cloudThickness;', 'cloudTop_radius = realPlanetRadius + 9500.0;');

                if (!source.includes('hRatioCongestus')) {
                    var injection = `
                        float hRatioCongestus = (height - 1500.0) / 7000.0;
                        if (hRatioCongestus > 0.0 && hRatioCongestus < 1.0) {
                            vec3 pTower = p * 0.65 + wind * 1.2;
                            float towerMask = noise(pTower * 0.06);
                            
                            if (towerMask > 0.38) {
                                float detail = noise(pTower * 0.35);
                                float cauliflower = 0.45 * noise(pTower * 1.2);
                                if (lod >= 1) cauliflower += 0.22 * noise(pTower * 2.4);
                                
                                float verticalProfile = saturate(sin(hRatioCongestus * 3.14159) * 1.6);
                                float towerStrength = saturate((towerMask - 0.38) * 3.8);
                                
                                float densCongestus = towerStrength * verticalProfile * 3.5 * finalCoverage;
                                densCongestus -= (1.0 - detail) * 0.75;
                                densCongestus -= cauliflower * 0.6;
                                
                                dens = max(dens, clamp(densCongestus, 0.0, 1.0));
                            }
                        }
                        return clamp(dens, 0.0, 1.0);
                    `;
                    source = source.replace('return clamp(dens, 0.0, 1.0);', injection);
                }
                console.log("[GeoFS Congestus Mod] Towering Cumulus Congestus active!");
            }
            return orig.call(this, shader, source);
        };
    }

    if (targetWindow.WebGLRenderingContext) {
        var orig1 = targetWindow.WebGLRenderingContext.prototype.shaderSource;
        targetWindow.WebGLRenderingContext.prototype.shaderSource = injectCongestusV2(orig1);
    }
    if (targetWindow.WebGL2RenderingContext) {
        var orig2 = targetWindow.WebGL2RenderingContext.prototype.shaderSource;
        targetWindow.WebGL2RenderingContext.prototype.shaderSource = injectCongestusV2(orig2);
    }
})();
