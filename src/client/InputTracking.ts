import Packet from '#/io/Packet.js';

export default class InputTracking {
    static active: boolean = false;
    static out: Packet | null = null;
    static old: Packet | null = null;
    static lastTime: number = 0;
    static trackedCount: number = 0;
    static lastMoveTime: number = 0;
    static lastX: number = 0;
    static lastY: number = 0;

    static activate(): void {
        this.out = Packet.alloc(1);
        this.old = null;
        this.lastTime = performance.now();
        this.active = true;
    }

    static deactivate(): void {
        this.active = false;
        this.out = null;
        this.old = null;
    }

    static flush(): Packet | null {
        let buf: Packet | null = null;
        if (this.old && this.active) {
            buf = this.old;
        }

        this.old = null;
        return buf;
    }

    static stop(): Packet | null {
        let buf: Packet | null = null;
        if (this.out && this.out.pos > 0 && this.active) {
            buf = this.out;
        }

        this.deactivate();
        return buf;
    }

    private static ensureCapacity(n: number): void {
        if (this.out && this.out.pos + n >= 500) {
            const buf: Packet = this.out;
            this.out = Packet.alloc(1);
            this.old = buf;
        }
    }

    static mousePressed(x: number, y: number, button: number): void {
        if (!this.active || !this.out || x < 0 || x >= 789 || y < 0 || y >= 532) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(5);
        if (button === 1) {
            this.out.p1(1);
        } else {
            this.out.p1(2);
        }
        this.out.p1(delta);
        this.out.p3((y << 10) + x);
    }

    static mouseReleased(button: number): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(2);
        if (button === 1) {
            this.out.p1(3);
        } else {
            this.out.p1(4);
        }
        this.out.p1(delta);
    }

    static mouseMoved(x: number, y: number): void {
        if (!this.active || !this.out || x < 0 || x >= 789 || y < 0 || y >= 532) {
            return;
        }

        const now: number = performance.now();
        if (now - this.lastMoveTime < 50) {
            return;
        }

        this.lastMoveTime = now;
        this.trackedCount++;

        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        if (x - this.lastX < 8 && x - this.lastX >= -8 && y - this.lastY < 8 && y - this.lastY >= -8) {
            this.ensureCapacity(3);
            this.out.p1(5);
            this.out.p1(delta);
            this.out.p1(((y + 8 - this.lastY) << 4) + x + 8 - this.lastX);
        } else if (x - this.lastX < 128 && x - this.lastX >= -128 && y - this.lastY < 128 && y - this.lastY >= -128) {
            this.ensureCapacity(4);
            this.out.p1(6);
            this.out.p1(delta);
            this.out.p1(x + 128 - this.lastX);
            this.out.p1(y + 128 - this.lastY);
        } else {
            this.ensureCapacity(5);
            this.out.p1(7);
            this.out.p1(delta);
            this.out.p3((y << 10) + x);
        }

        this.lastX = x;
        this.lastY = y;
    }

    static keyPressed(key: number): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        if (key === 1000) {
            key = 11;
        } else if (key === 1001) {
            key = 12;
        } else if (key === 1002) {
            key = 14;
        } else if (key === 1003) {
            key = 15;
        } else if (key >= 1008) {
            key -= 992;
        }

        this.ensureCapacity(3);
        this.out.p1(8);
        this.out.p1(delta);
        this.out.p1(key);
    }

    static keyReleased(key: number): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        if (key === 1000) {
            key = 11;
        } else if (key === 1001) {
            key = 12;
        } else if (key === 1002) {
            key = 14;
        } else if (key === 1003) {
            key = 15;
        } else if (key >= 1008) {
            key -= 992;
        }

        this.ensureCapacity(3);
        this.out.p1(9);
        this.out.p1(delta);
        this.out.p1(key);
    }

    static focusGained(): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(2);
        this.out.p1(10);
        this.out.p1(delta);
    }

    static focusLost(): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(2);
        this.out.p1(11);
        this.out.p1(delta);
    }

    static mouseEntered(): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(2);
        this.out.p1(12);
        this.out.p1(delta);
    }

    static mouseExited(): void {
        if (!this.active || !this.out) {
            return;
        }

        this.trackedCount++;
        const now: number = performance.now();
        let delta: number = ((now - this.lastTime) / 10) | 0;
        if (delta > 250) {
            delta = 250;
        }

        this.lastTime = now;

        this.ensureCapacity(2);
        this.out.p1(13);
        this.out.p1(delta);
    }
}
