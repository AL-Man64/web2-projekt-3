/*
 * Udaljenosti trenutnih i najviše ostvarenih bodova od ruba
 */
export const SCORE_OFFSET = 20
export const SCORE_OFFSET_RIGHT = 100

/*
 * Opcije za cigle (udaljenost od gornjeg ruba, broj cigli po retku i stupcu, udaljenosti između
 * cigli, visina cigli, boja cigli po retku, bodovi cigli po retku)
 */
export const BRICK_OFFSET = 50
export const BRICKS_HORIZONTAL = 10
export const BRICKS_VERTICAL = 5
export const BRICK_HEIGHT = 25
export const BRICK_GAP_HORIZONTAL = 30
export const BRICK_GAP_VERTICAL = 15
export const BRICK_COLOR_PER_ROW = [
    'rgb(153, 51, 0)',
    'rgb(255, 0, 0)',
    'rgb(255, 153, 204)',
    'rgb(0, 255, 0)',
    'rgb(255, 255, 153)',
]
// Inicijalno sam postavio više bodova za dalje retke, kad sam vidio da je u zadatku određen samo
// jedan bod po cigli samo sam ovamo promijenio vrijednosti u 1 bez promjene u kodu
export const POINTS_PER_ROW = [1, 1, 1, 1, 1]

/*
 * Opcije za palicu (udaljenost od donjeg ruba, veličina, brzina)
 */
export const PAD_OFFSET = BRICK_GAP_VERTICAL
export const PAD_WIDTH = 200
export const PAD_HEIGHT = BRICK_HEIGHT
export const PAD_SPEED = 1000

/*
 * Opcije za lopticu (veličina, inicijalna brzina i ubrzanje)
 */
export const BALL_SIZE = BRICK_GAP_HORIZONTAL
export const BALL_SPEEDUP = 15
export const BALL_INITIAL_SPEED = Math.max(
    PAD_SPEED - BRICKS_HORIZONTAL * BRICKS_VERTICAL * BALL_SPEEDUP,
    50,
)
