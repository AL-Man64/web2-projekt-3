import {
    BALL_SIZE,
    BALL_INITIAL_SPEED,
    BRICK_HEIGHT,
    BRICKS_HORIZONTAL,
    BRICKS_VERTICAL,
    COLOR_PER_ROW,
    GAP_HORIZONTAL,
    GAP_VERTICAL,
    PAD_HEIGHT,
    PAD_OFFSET,
    PAD_SPEED,
    PAD_WIDTH,
    POINTS_PER_ROW,
    BALL_SPEEDUP,
    BRICK_OFFSET,
    SCORE_OFFSET,
    SCORE_OFFSET_RIGHT,
} from './consts.js'
import collision from './collision.js'
import drawing from './drawing.js'

const refreshes = Number.parseInt(localStorage.getItem('refreshes') || '0') + 1
localStorage.setItem('refreshes', refreshes.toString())

console.log(`Refreshed ${refreshes} times`)

const inputActions = {
    space: false,
    left: false,
    right: false,
}

/** @param {KeyboardEvent} ev  */
function onKeyDown(ev) {
    if (ev.repeat) {
        return
    }

    if (ev.key == ' ') {
        inputActions.space = true
    } else if (ev.key == 'a') {
        inputActions.left = true
    } else if (ev.key == 'd') {
        inputActions.right = true
    }
}
document.addEventListener('keydown', onKeyDown)

/** @param {KeyboardEvent} ev  */
function onKeyUp(ev) {
    if (ev.repeat) {
        return
    }

    if (ev.key == ' ') {
        inputActions.space = false
    } else if (ev.key == 'a') {
        inputActions.left = false
    } else if (ev.key == 'd') {
        inputActions.right = false
    }
}
document.addEventListener('keyup', onKeyUp)

const actx = new AudioContext()
/** @type {AudioBuffers} */
const buffers = {}

/**
 * @param {string} name
 * @param {string} url
 */
async function preload(name, url) {
    const res = await fetch(url)
    const data = await res.arrayBuffer()
    buffers[name] = await actx.decodeAudioData(data)
}

/**
 * @param {string} name
 */
function play(name) {
    if (actx.state === 'suspended') actx.resume() // needed after autoplay block
    const source = actx.createBufferSource()
    source.buffer = buffers[name]
    source.connect(actx.destination)
    source.start(0)
}

await preload('brick_break', 'brick_break.ogg')
await preload('collision', 'collision.ogg')
await preload('game_over', 'game_over.ogg')
await preload('milestone', 'milestone.ogg')
await preload('win', 'win.ogg')

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('gamearea'))
const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'))

/** @type {BreakoutState} */
const state = {
    gameState: 'intro',
}

function initGameState() {
    const bricks = []

    // Width and height of a single brick
    const width = (canvas.width - (BRICKS_HORIZONTAL + 1) * GAP_HORIZONTAL) / BRICKS_HORIZONTAL
    const height = BRICK_HEIGHT

    for (let r = 0; r < BRICKS_VERTICAL; r++) {
        for (let c = 0; c < BRICKS_HORIZONTAL; c++) {
            bricks.push({
                width,
                height,
                pos: {
                    x: (GAP_HORIZONTAL + width) * c + GAP_HORIZONTAL,
                    y: (GAP_VERTICAL + height) * r + GAP_VERTICAL + BRICK_OFFSET,
                },
                color: COLOR_PER_ROW[r],
                pts: POINTS_PER_ROW[r],
            })
        }
    }

    state.entities = {
        bricks,
        pad: {
            width: PAD_WIDTH,
            height: PAD_HEIGHT,
            pos: {
                x: (canvas.width - PAD_WIDTH) / 2,
                y: canvas.height - PAD_HEIGHT - PAD_OFFSET,
            },
            color: 'white',
        },
        ball: {
            width: BALL_SIZE,
            height: BALL_SIZE,
            pos: {
                x: (canvas.width - BALL_SIZE) / 2,
                y: canvas.height - BALL_SIZE - PAD_HEIGHT - PAD_OFFSET,
            },
            vel: {
                x: Math.random() >= 0.5 ? BALL_INITIAL_SPEED : -BALL_INITIAL_SPEED,
                y: -BALL_INITIAL_SPEED,
            },
            color: 'white',
        },
    }

    state.pts = 0

    play('collision')
}

/** @param {number} dt */
function update(dt) {
    if (state.gameState == 'intro' && inputActions.space) {
        state.gameState = 'running'
        initGameState()
    } else if (state.gameState == 'running') {
        if (state.entities === undefined || state.pts === undefined) {
            throw Error('Game was not properly initialized')
        }

        const ball = state.entities.ball

        ball.pos.x += ball.vel.x * dt
        ball.pos.y += ball.vel.y * dt

        const pad = state.entities.pad
        pad.pos.x += (Number(inputActions.right) - Number(inputActions.left)) * PAD_SPEED * dt
        if (pad.pos.x < 0) {
            pad.pos.x = 0
        } else if (pad.pos.x + PAD_WIDTH > canvas.width) {
            pad.pos.x = canvas.width - PAD_WIDTH
        }

        let status = collision.checkCollision(ball, pad)
        if (status.collision) {
            ball.vel.y = -ball.vel.y
            ball.pos.y = pad.pos.y - BALL_SIZE
            play('collision')
        }

        if (ball.pos.x < 0) {
            ball.vel.x = -ball.vel.x
            ball.pos.x = 0
            play('collision')
        } else if (ball.pos.x + BALL_SIZE > canvas.width) {
            ball.vel.x = -ball.vel.x
            ball.pos.x = canvas.width - BALL_SIZE
            play('collision')
        } else if (ball.pos.y < 0) {
            ball.vel.y = -ball.vel.y
            ball.pos.y = 0
            play('collision')
        } else if (ball.pos.y > canvas.height) {
            state.gameState = 'game-over'
            if (state.pts > Number.parseInt(localStorage.getItem('highscore') || '0')) {
                localStorage.setItem('highscore', state.pts.toString())
            }
            play('game_over')
        }

        const i = state.entities.bricks.findIndex((brick) => {
            const status = collision.checkCollision(ball, brick)
            if (status.collision) {
                return true
            }
        })
        if (i !== -1) {
            const brick = state.entities.bricks.splice(i, 1)[0]

            state.pts += brick.pts

            if (state.entities.bricks.length === 0) {
                state.gameState = 'win'
                play('win')
                return
            } else {
                play('brick_break')
            }

            ball.vel.x += Math.sign(ball.vel.x) * BALL_SPEEDUP
            ball.vel.y += Math.sign(ball.vel.y) * BALL_SPEEDUP

            const status = collision.checkCollision(ball, brick)
            if (status.direction === undefined) {
                throw Error('The direction should have been determined for the collision')
            }

            if (status.direction.y !== 0) {
                ball.pos.y =
                    brick.pos.y +
                    brick.height * Number(status.direction.y > 0) -
                    ball.height * Number(status.direction.y < 0)
                ball.vel.y = -ball.vel.y
            } else if (status.direction.x !== 0) {
                ball.pos.x =
                    brick.pos.x +
                    brick.width * Number(status.direction.x > 0) -
                    ball.width * Number(status.direction.x < 0)
                ball.vel.x = -ball.vel.x
            }
        }
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (state.gameState == 'intro') {
        ctx.fillStyle = 'white'

        const metrics = drawing.drawText(
            ctx,
            'BREAKOUT',
            { x: canvas.width / 2, y: canvas.height / 2 },
            { size: 36, bold: true },
        )
        const tHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
        drawing.drawText(
            ctx,
            'Press SPACE to begin',
            { x: canvas.width / 2, y: (canvas.height + tHeight) / 2 + 10 },
            { bold: true, italic: true, baseline: 'top' },
        )
    } else if (state.gameState == 'running') {
        if (state.entities === undefined || state.pts === undefined) {
            throw Error('Game was not properly initialized')
        }

        drawing.drawText(
            ctx,
            state.pts.toString(),
            { x: SCORE_OFFSET, y: SCORE_OFFSET },
            { size: 36, bold: true, align: 'left', baseline: 'top' },
        )
        drawing.drawText(
            ctx,
            localStorage.getItem('highscore') || '0',
            { x: canvas.width - SCORE_OFFSET_RIGHT, y: SCORE_OFFSET },
            { size: 36, bold: true, align: 'right', baseline: 'top' },
        )

        for (const brick of state.entities.bricks) {
            drawing.drawEntity(ctx, brick)
        }
        drawing.drawEntity(ctx, state.entities.pad)
        drawing.drawEntity(ctx, state.entities.ball)
    } else if (state.gameState == 'game-over') {
        drawing.drawText(
            ctx,
            'GAME OVER',
            { x: canvas.width / 2, y: canvas.height / 2 },
            { color: 'yellow', size: 40, bold: true },
        )
    } else if (state.gameState == 'win') {
        drawing.drawText(
            ctx,
            'YOU WON',
            { x: canvas.width / 2, y: canvas.height / 2 },
            { color: 'yellow', size: 40, bold: true },
        )
    }
}

let pt = 0
/** @param {number} t */
function onAnimationFrame(t) {
    const dt = (t - pt) / 1000
    pt = t

    update(dt)
    render()
    requestAnimationFrame(onAnimationFrame)
}

requestAnimationFrame(onAnimationFrame)
