/**
 * @param {CanvasRenderingContext2D} ctx 2D kontekst canvas elementa
 * @param {string} text Tekst koji treba napisati
 * @param {Vec2D} pos Pozicija teksta koji treba napisati
 * @param {TextProperties} props Opcije teksta (položaj, font, boja)
 * @returns {TextMetrics} Veličine upravo ispisanog teksta
 */
function drawText(ctx, text, pos, props) {
    let font = `${props.size || '18'}px helvetica`
    if (props.italic !== undefined && props.italic) {
        font = 'italic ' + font
    }
    if (props.bold !== undefined && props.bold) {
        font = 'bold ' + font
    }

    ctx.textAlign = props.align || 'center'
    ctx.textBaseline = props.baseline || 'middle'
    ctx.fillStyle = props.color || 'white'
    ctx.font = font

    const size = ctx.measureText(text)
    ctx.fillText(text, pos.x, pos.y)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'white'
    ctx.font = '18px helvetica'

    return size
}

/**
 * @param {CanvasRenderingContext2D} ctx 2D kontekst canvas elementa
 * @param {DrawableEntity} e Entitet koji treba nacrtati
 */
function drawEntity(ctx, e) {
    ctx.fillStyle = e.color
    ctx.shadowColor = e.color
    ctx.shadowOffsetX = 4
    ctx.shadowOffsetY = 2
    ctx.shadowBlur = 2

    ctx.fillRect(e.pos.x, e.pos.y, e.width, e.height)

    ctx.fillStyle = 'white'
    ctx.shadowColor = 'white'
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    ctx.shadowBlur = 0
}

export default { drawText, drawEntity }
