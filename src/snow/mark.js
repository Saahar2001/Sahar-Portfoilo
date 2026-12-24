/* Her sign: one band of ice, folded five times into the letter S and the six sides of a snow crystal. In the order it folds. */
const P = [[[50, 9], [85.507, 29.5], [85.507, 49.564], [50, 29.064]], [[50, 9], [14.493, 29.5], [14.493, 49.564], [50, 29.064]], [[14.493, 29.5], [85.507, 50.436], [85.507, 70.5], [14.493, 49.564]], [[85.507, 70.5], [50, 91], [50, 70.936], [85.507, 50.436]], [[50, 91], [14.493, 70.5], [14.493, 50.436], [50, 70.936]]];
export const BOX = '9 9 82 82';
/* the two sets of colours: in front of the night, and in front of snow */
export const NIGHT = ['#d5eaff', '#ffffff', '#8fc4fa', '#4a93e4', '#2b6fc2'], DAY = ['#4b97e6', '#7db7f2', '#2566b0', '#174a8c', '#0b2f66'];
/* the colours come from the page: --n1 to --n5 */
export const sign = () => `<svg viewBox="${BOX}">${ribbon()}</svg>`;
export const ribbon = c => P.map((p, i) => `<polygon points="${p.map(x => x.join(' ')).join(' ')}"${c ? ` fill="${c[i]}" stroke="${c[i]}" stroke-width=".3"` : ''}/>`).join('');
export const mark = (c, more = '') => `<svg viewBox="${BOX}"${more}>${ribbon(c)}</svg>`;
