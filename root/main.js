import {
    BALL_SIZE,
    BALL_INITIAL_SPEED,
    BRICK_HEIGHT,
    BRICKS_HORIZONTAL,
    BRICKS_VERTICAL,
    BRICK_COLOR_PER_ROW,
    BRICK_GAP_HORIZONTAL,
    BRICK_GAP_VERTICAL,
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

// Objekt koji predstavlja moguće akcije igrača, te jesu li pritisnute (true) ili ne (false, default)
const inputActions = {
    space: false,
    left: false,
    right: false,
}

/**
 * @param {string} key Uz koju tipku je vezan događaj
 * @param {'pressed' | 'released'} action Je li tipka pritisnuta ili puštena
 */
function handleKeyEvent(key, action) {
    const bAction = action === 'pressed'

    if (key == ' ') {
        inputActions.space = bAction
    } else if (key == 'a') {
        inputActions.left = bAction
    } else if (key == 'd') {
        inputActions.right = bAction
    }
}

document.addEventListener('keydown', (ev) => {
    if (ev.repeat) {
        return
    }
    handleKeyEvent(ev.key, 'pressed')
})
document.addEventListener('keyup', (ev) => {
    handleKeyEvent(ev.key, 'released')
})

const actx = new AudioContext()
/** @type {AudioBuffers} */
const buffers = {}

/**
 * Učitaj audio zvuk iz URL-a za buduće korištenje
 * @param {string} name Ime audio zvuka
 * @param {string} url URL audio zvuka
 */
async function preload(name, url) {
    const res = await fetch(url)
    const data = await res.arrayBuffer()
    buffers[name] = await actx.decodeAudioData(data)
}

/**
 * Pusti učitani audio zvuk da svira
 * @param {string} name Ime audio zvuka
 */
function play(name) {
    if (actx.state === 'suspended') actx.resume() // needed after autoplay block
    const source = actx.createBufferSource()
    source.buffer = buffers[name]
    source.connect(actx.destination)
    source.start(0)
}

// Učitavanje korištenih zvukova
await Promise.all([
    preload('brick_break', 'brick_break.ogg'),
    preload('collision', 'collision.ogg'),
    preload('game_over', 'game_over.ogg'),
    preload('milestone', 'milestone.ogg'),
    preload('win', 'win.ogg'),
])

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('gamearea'))
const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'))

/** @type {BreakoutState} */
const state = {
    gameState: 'intro',
}

// Inicijalizacija state objekta pri početku igre
function initGameState() {
    const bricks = []

    // Širinu cigle računamo prema preddefiniranim veličinama canvas objekta i horizontalne udaljenosti između cigli
    const width =
        (canvas.width - (BRICKS_HORIZONTAL + 1) * BRICK_GAP_HORIZONTAL) / BRICKS_HORIZONTAL
    const height = BRICK_HEIGHT

    // Stvaramo 50 cigli po retcima i stupcima, ubacujemo njihova svojstva u bricks listu
    for (let r = 0; r < BRICKS_VERTICAL; r++) {
        for (let c = 0; c < BRICKS_HORIZONTAL; c++) {
            bricks.push({
                width,
                height,
                pos: {
                    x: (BRICK_GAP_HORIZONTAL + width) * c + BRICK_GAP_HORIZONTAL,
                    y: (BRICK_GAP_VERTICAL + height) * r + BRICK_GAP_VERTICAL + BRICK_OFFSET,
                },
                color: BRICK_COLOR_PER_ROW[r],
                pts: POINTS_PER_ROW[r],
            })
        }
    }

    state.entities = {
        bricks,
        // Svojstva palice
        pad: {
            width: PAD_WIDTH,
            height: PAD_HEIGHT,
            pos: {
                x: (canvas.width - PAD_WIDTH) / 2,
                y: canvas.height - PAD_HEIGHT - PAD_OFFSET,
            },
            color: 'white',
        },
        // Svojstva loptice
        ball: {
            width: BALL_SIZE,
            height: BALL_SIZE,
            pos: {
                x: (canvas.width - BALL_SIZE) / 2,
                y: canvas.height - BALL_SIZE - PAD_HEIGHT - PAD_OFFSET,
            },
            // Nasumičan smjer loptice na početku igre
            vel: {
                x: Math.random() >= 0.5 ? BALL_INITIAL_SPEED : -BALL_INITIAL_SPEED,
                y: -BALL_INITIAL_SPEED,
            },
            color: 'white',
        },
    }

    state.pts = 0

    // Zvuk kolizije korišten i kao zvuk početka igre
    play('collision')
}

/**
 * Napravi promjene na stanjima objekata ovisno o mođusobnom odnosu (kolizije i sl.), korisničkom unosu i vremenskom razmaku
 * @param {number} dt Vremenski razmak između trenutnog i prethodnog frame-a
 */
function update(dt) {
    if (state.gameState == 'intro' && inputActions.space) {
        // Pokreni igru
        state.gameState = 'running'
        initGameState()
    } else if (state.gameState == 'running') {
        // Provjera se vrši da zadovoljim typechecker, također forsira korektnost koda
        if (state.entities === undefined || state.pts === undefined) {
            throw Error('Game was not properly initialized')
        }

        // Pomjeramo lopte i palicu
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

        // Provjera kolizije loptice i palice, treba li lopticu "odbiti" od palicu
        let status = collision.checkCollision(ball, pad)
        if (status.collision) {
            ball.vel.y = -ball.vel.y
            ball.pos.y = pad.pos.y - BALL_SIZE
            play('collision')
        }

        // Provjera treba li lopticu odbiti od rubove canvas elementa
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
            // Ako je loptica otišla u donji rub, onda je igra "izgubljena"
            state.gameState = 'game-over'
            if (state.pts > Number.parseInt(localStorage.getItem('highscore') || '0')) {
                localStorage.setItem('highscore', state.pts.toString())
            }
            play('game_over')
        }

        // Tražimo prvu ciglu s kojom se sudara loptica
        const i = state.entities.bricks.findIndex((brick) => {
            const status = collision.checkCollision(ball, brick)
            if (status.collision) {
                return true
            }
        })
        // Ukoliko je došlo do kolizije, uklanjamo tu ciglu, ako je moguće od nju odbijamo kuglicu s ubrzanjem, i provjeravamo je li igra osvojena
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
                console.warn('The direction should have been determined for the collision')
            } else {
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
}

// Iscrtaj sve objekte u igri
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (state.gameState == 'intro') {
        // Iscrtaj "početni ekran"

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

        // Iscrtavanje bodova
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

        // Iscrtavanje svih entiteta
        for (const brick of state.entities.bricks) {
            drawing.drawEntity(ctx, brick)
        }
        drawing.drawEntity(ctx, state.entities.pad)
        drawing.drawEntity(ctx, state.entities.ball)
    } else if (state.gameState == 'game-over') {
        // Iscrtaj ekran "izgubljene" igre
        drawing.drawText(
            ctx,
            'GAME OVER',
            { x: canvas.width / 2, y: canvas.height / 2 },
            { color: 'yellow', size: 40, bold: true },
        )
    } else if (state.gameState == 'win') {
        // Iscrtaj ekran "osvojene" igre
        drawing.drawText(
            ctx,
            'YOU WON',
            { x: canvas.width / 2, y: canvas.height / 2 },
            { color: 'yellow', size: 40, bold: true },
        )
    }
}

// Varijabla koja drži vrijeme prethodnog frame-a
let pt = 0

/** @param {number} t */
function onAnimationFrame(t) {
    // Izračun delta vremena (vremenskog razmaka)
    const dt = (t - pt) / 1000
    pt = t

    // Ažuriranje i crtanje scene
    update(dt)
    render()

    // Ponovno tražimo frame
    requestAnimationFrame(onAnimationFrame)
}

// Tražimo prvi frame
requestAnimationFrame(onAnimationFrame)
