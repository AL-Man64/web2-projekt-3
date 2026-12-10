/**
 * Provjeri status kolizije dva Entity objekta
 * @param {Entity} e1 Prvi entitet
 * @param {Entity} e2 Drugi entitet
 * @returns {CollisionStatus} Status kolizije koji sadrži vrijednosti je li došlo do kolizije, i, ako se može odrediti, iz kojeg smjera (približno) je prvi objekt kolidirao sa drugim
 */
function checkCollision(e1, e2) {
    const collision =
        e1.pos.x + e1.width > e2.pos.x &&
        e2.pos.x + e2.width > e1.pos.x &&
        e1.pos.y + e1.height > e2.pos.y &&
        e2.pos.y + e2.height > e1.pos.y

    let direction = undefined
    if (collision) {
        direction = { x: 0, y: 0 }

        if (e1.pos.x < e2.pos.x) {
            direction.x -= 1
        }
        if (e2.pos.x + e2.width < e1.pos.x + e1.width) {
            direction.x += 1
        }
        if (e1.pos.y < e2.pos.y) {
            direction.y -= 1
        }
        if (e2.pos.y + e2.height < e1.pos.y + e1.height) {
            direction.y += 1
        }

        if (direction.x !== 0 && direction.y !== 0) {
            const xDist =
                (e1.pos.x + e1.width - e2.pos.x) * Number(direction.x < 0) +
                (e2.pos.x + e2.width - e1.pos.x) * Number(direction.x > 0)
            const yDist =
                (e1.pos.y + e1.height - e2.pos.y) * Number(direction.y < 0) +
                (e2.pos.y + e2.height - e1.pos.y) * Number(direction.y > 0)

            if (xDist < yDist) {
                direction.y = 0
            } else {
                direction.x = 0
            }
        }
    }

    return { collision, direction }
}

export default { checkCollision }
