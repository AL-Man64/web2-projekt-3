/** Tip koji predstavlja vektor 2D prostora (ishodište u gornjem lijevom kutu) */
interface Vec2D {
    x: number
    y: number
}

/** Osnovna svojstva jednog entiteta */
interface Entity {
    pos: Vec2D
    width: number
    height: number
}

/** Entitet koji se može iscrtati */
interface DrawableEntity extends Entity {
    color: string
}

/** Entitet koji se stalno kreće */
interface MovingEntity extends Entity {
    vel: Vec2D
}

/** Tip koji ima "osvojive" bodove */
interface HasPoints {
    pts: number
}

/** Status kolizije, uz svojstvo je li do kolizije došlo i iz kojeg približnog smjera je do nje došlo */
interface CollisionStatus {
    collision: boolean
    direction?: Vec2D
}

/** Učitani audio spremnici */
interface AudioBuffers {
    [key: string]: AudioBuffer
}

/** Svojstva za iscrtavanje teksta */
interface TextProperties {
    color?: string
    align?: 'left' | 'center' | 'right'
    baseline?: 'top' | 'middle' | 'bottom'
    size?: number
    bold?: boolean
    italic?: boolean
}

/** Konkretni entiteti za igru BREAKOUT */
interface BreakoutEntities {
    bricks: (DrawableEntity & HasPoints)[]
    pad: DrawableEntity
    ball: DrawableEntity & MovingEntity
}

/** Stanje igre BREAKOUT */
interface BreakoutState {
    gameState: 'intro' | 'running' | 'game-over' | 'win'
    entities?: BreakoutEntities
    pts?: number
}
