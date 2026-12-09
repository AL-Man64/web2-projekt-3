interface Vec2D {
    x: number
    y: number
}

interface Entity {
    pos: Vec2D
    width: number
    height: number
}

interface DrawableEntity extends Entity {
    color: string
}

interface MovingEntity {
    vel: Vec2D
}

interface HasPoints {
    pts: number
}

interface BreakoutEntities {
    bricks: (DrawableEntity & HasPoints)[]
    pad: DrawableEntity
    ball: DrawableEntity & MovingEntity
}

interface BreakoutState {
    gameState: 'intro' | 'running' | 'game-over' | 'win'
    entities?: BreakoutEntities
    pts?: number
}

interface CollisionStatus {
    collision: boolean
    direction?: Vec2D
}

interface AudioBuffers {
    [key: string]: AudioBuffer
}

interface TextProperties {
    color?: string
    align?: 'left' | 'center' | 'right'
    baseline?: 'top' | 'middle' | 'bottom'
    size?: number
    bold?: boolean
    italic?: boolean
}
