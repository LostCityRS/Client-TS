import Packet from '#/io/Packet.js';

export default class WordPack {
    // prettier-ignore
    private static TABLE: string[] = [
        ' ', 'e', 't', 'a', 'o', 'i', 'h', 'n', 's', 'r', 'd', 'l', 'u',
        'm', 'w', 'c', 'y', 'f', 'g', 'p', 'b', 'v', 'k', 'x', 'j', 'q', 'z',
        '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
        ' ', '!', '?', '.', ',', ':', ';', '(', ')', '-', '&', '*', '\\', '\'', '@', '#', '+', '=', '£', '$', '%', '"', '[', ']'
    ];

    private static buffer: string[] = [];
    private static temp: Packet = new Packet(new Uint8Array(100));

    static unpack(packet: Packet, length: number): string {
        let charCount: number = 0;
        let pendingNibble: number = -1;
        let nibble: number;
        for (let index: number = 0; index < length; index++) {
            const packed: number = packet.g1();
            nibble = (packed >> 4) & 0xf;
            if (pendingNibble !== -1) {
                this.buffer[charCount++] = this.TABLE[(pendingNibble << 4) + nibble - 195];
                pendingNibble = -1;
            } else if (nibble < 13) {
                this.buffer[charCount++] = this.TABLE[nibble];
            } else {
                pendingNibble = nibble;
            }
            nibble = packed & 0xf;
            if (pendingNibble !== -1) {
                this.buffer[charCount++] = this.TABLE[(pendingNibble << 4) + nibble - 195];
                pendingNibble = -1;
            } else if (nibble < 13) {
                this.buffer[charCount++] = this.TABLE[nibble];
            } else {
                pendingNibble = nibble;
            }
        }
        let capitalizeNext: boolean = true;
        for (let index: number = 0; index < charCount; index++) {
            const char: string = this.buffer[index];
            if (capitalizeNext && char >= 'a' && char <= 'z') {
                this.buffer[index] = char.toUpperCase();
                capitalizeNext = false;
            }
            if (char === '.' || char === '!' || char === '?') {
                capitalizeNext = true;
            }
        }
        return this.buffer.slice(0, charCount).join('');
    }

    static sanitize(text: string): string {
        this.temp.pos = 0;
        this.pack(this.temp, text);
        const length: number = this.temp.pos;
        this.temp.pos = 0;
        return this.unpack(this.temp, length);
    }

    static pack(packet: Packet, text: string): void {
        if (text.length > 80) {
            text = text.substring(0, 80);
        }
        text = text.toLowerCase();
        let pendingNibble: number = -1;
        for (let index: number = 0; index < text.length; index++) {
            const char: string = text.charAt(index);
            let code: number = 0;
            for (let tableIndex: number = 0; tableIndex < this.TABLE.length; tableIndex++) {
                if (char === this.TABLE[tableIndex]) {
                    code = tableIndex;
                    break;
                }
            }
            if (code > 12) {
                code += 195;
            }
            if (pendingNibble === -1) {
                if (code < 13) {
                    pendingNibble = code;
                } else {
                    packet.p1(code);
                }
            } else if (code < 13) {
                packet.p1((pendingNibble << 4) + code);
                pendingNibble = -1;
            } else {
                packet.p1((pendingNibble << 4) + (code >> 4));
                pendingNibble = code & 0xf;
            }
        }
        if (pendingNibble !== -1) {
            packet.p1(pendingNibble << 4);
        }
    }
}
