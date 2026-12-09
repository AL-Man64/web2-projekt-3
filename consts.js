export const SCORE_OFFSET = 20
export const SCORE_OFFSET_RIGHT = 100

export const BRICK_OFFSET = 50
export const BRICKS_HORIZONTAL = 10
export const BRICKS_VERTICAL = 5

export const GAP_HORIZONTAL = 30
export const GAP_VERTICAL = 15

export const BRICK_HEIGHT = 25

export const PAD_OFFSET = GAP_VERTICAL
export const PAD_WIDTH = 200
export const PAD_HEIGHT = BRICK_HEIGHT
export const PAD_SPEED = 1000

export const BALL_SIZE = GAP_HORIZONTAL
export const BALL_SPEEDUP = 15
export const BALL_INITIAL_SPEED = Math.max(
    PAD_SPEED - BRICKS_HORIZONTAL * BRICKS_VERTICAL * BALL_SPEEDUP,
    50,
)

export const COLOR_PER_ROW = [
    'rgb(153, 51, 0)',
    'rgb(255, 0, 0)',
    'rgb(255, 153, 204)',
    'rgb(0, 255, 0)',
    'rgb(255, 255, 153)',
]
export const POINTS_PER_ROW = [250, 200, 150, 100, 50]
