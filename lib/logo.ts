/**
 * The BeyondOboe logo, redrawn from a small picture of it. To use the original artwork, replace the drawings here:
 * the header, the footer, the home screen icon and the picture shown with shared links all come from this file.
 * Only the browser tab's icon, app/icon.svg, is separate. It holds a copy of `O`.
 */
export const SITE_NAME = "BeyondOboe";

export const VIEW_BOX = "59 70 1852 290";

/** "Beyond", drawn as lines `LINE` wide, so that it can be made a little heavier where the logo is small. */
export const BEYOND = "M73 91H160C190 91 206 108 206 137S190 187 160 187H73M160 187C199 187 219 206 219 237S201 286 170 286H73V84M245 203H402C400 156 372 129 324 129C274 129 245 160 245 210S274 291 324 291C366 291 394 268 400 228M641 129C686.2 129 719 163 719 210S686.2 291 641 291S563 257 563 210S595.8 129 641 129ZM745 126V293M745 200C745 156 772 129 815 129C858 129 880 152 880 196V293M1062 84V293M984 129C1029.2 129 1062 163 1062 210S1029.2 291 984 291S906 257 906 210S938.8 129 984 129Z";
export const LINE = 14;

/** "Oboe", and the tail and arm of the thin y, drawn as solid shapes. */
export const OBOE = "M398 126H414L483 293H467ZM548 126H564L472 352H456ZM1197 77C1265.8 77 1308 119 1308 187.5S1265.8 298 1197 298S1086 256 1086 187.5S1128.2 77 1197 77ZM1197 122C1154.8 122 1131 145.4 1131 187S1154.8 252 1197 252S1263 228.6 1263 187S1239.2 122 1197 122ZM1325 84H1367V146C1380 130 1399 122 1424 122C1478 122 1510 156 1510 210S1478 298 1424 298C1399 298 1380 290 1367 274V293H1325ZM1417 164C1387 164 1367 182.4 1367 210S1387 256 1417 256S1467 237.6 1467 210S1447 164 1417 164ZM1615.5 122C1671 122 1708 157.2 1708 210S1671 298 1615.5 298S1523 262.8 1523 210S1560 122 1615.5 122ZM1614.5 164C1584.8 164 1565 182.4 1565 210S1584.8 256 1614.5 256S1664 237.6 1664 210S1644.2 164 1614.5 164ZM1812 122C1870 122 1904 157 1904 215H1762C1765 243 1783 257 1812 257C1834 257 1849 250 1857 234H1902C1892 276 1860 298 1812 298C1754 298 1719 265 1719 210S1754 122 1812 122ZM1764 187H1856C1850 171 1835 163 1811 163S1770 171 1764 187Z";

/** The O alone, for places too small for the whole name. Its center is at 1197, 187.5. */
export const O = "M1197 77C1265.8 77 1308 119 1308 187.5S1265.8 298 1197 298S1086 256 1086 187.5S1128.2 77 1197 77ZM1197 122C1154.8 122 1131 145.4 1131 187S1154.8 252 1197 252S1263 228.6 1263 187S1239.2 122 1197 122Z";

/** The logo as a picture, for images made on the server. */
export const logoPicture = (color: string) =>
  picture(VIEW_BOX, `<path fill="none" stroke="${color}" stroke-width="${LINE}" d="${BEYOND}"/><path fill="${color}" d="${OBOE}"/>`);

export const markPicture = (color: string) => picture("1077 67.5 240 240", `<path fill="${color}" d="${O}"/>`);

const picture = (viewBox: string, inside: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${inside}</svg>`)}`;
