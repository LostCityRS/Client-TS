import JagFile from '#/io/JagFile.js';
import Packet from '#/io/Packet.js';

export default class WordFilter {
    private static readonly DOT: Uint16Array = new Uint16Array(
        ['d', 'o', 't']
            .join('')
            .split('')
            .map((char): number => char.charCodeAt(0))
    );

    private static readonly AT: Uint16Array = new Uint16Array(
        ['(', 'a', ')']
            .join('')
            .split('')
            .map((char): number => char.charCodeAt(0))
    );

    private static readonly SLASH: Uint16Array = new Uint16Array(
        ['s', 'l', 'a', 's', 'h']
            .join('')
            .split('')
            .map((char): number => char.charCodeAt(0))
    );

    private static whitelist: string[] = ['cook', "cook's", 'cooks', 'seeks', 'sheet', 'woop', 'woops', 'faq', 'noob', 'noobs'];

    private static readonly tlds: Uint16Array[] = [];
    private static readonly tldStrictness: number[] = [];
    private static readonly badWords: Uint16Array[] = [];
    private static readonly badWordExceptions: number[][][] = [];
    private static readonly domains: Uint16Array[] = [];
    private static readonly knownFragments: number[] = [];

    static unpack(wordenc: JagFile): void {
        const fragments: Packet = new Packet(wordenc.read('fragmentsenc.txt'));
        const badWords: Packet = new Packet(wordenc.read('badenc.txt'));
        const domains: Packet = new Packet(wordenc.read('domainenc.txt'));
        const tlds: Packet = new Packet(wordenc.read('tldlist.txt'));
        this.readLists(badWords, domains, fragments, tlds);
    }

    static filter(text: string): string {
        const chars: string[] = [...text];
        this.normalizeChars(chars);
        const trimmed: string = chars.join('').trim();
        const lowercase: string = trimmed.toLowerCase();
        const filtered: string[] = [...lowercase];
        this.filterTlds(filtered);
        this.filterBadWords(filtered);
        this.filterDomains(filtered);
        this.filterIpAddresses(filtered);
        for (let wordIndex: number = 0; wordIndex < this.whitelist.length; wordIndex++) {
            let matchIndex: number = -1;
            while ((matchIndex = lowercase.indexOf(this.whitelist[wordIndex], matchIndex + 1)) !== -1) {
                const word: string[] = [...this.whitelist[wordIndex]];
                for (let charIndex: number = 0; charIndex < word.length; charIndex++) {
                    filtered[charIndex + matchIndex] = word[charIndex];
                }
            }
        }
        this.restoreUppercase(filtered, [...trimmed]);
        this.lowercaseMidWord(filtered);
        return filtered.join('').trim();
    }

    private static readLists(badWords: Packet, domains: Packet, fragments: Packet, tlds: Packet): void {
        this.readBadWords(badWords);
        this.readDomains(domains);
        this.readFragments(fragments);
        this.readTlds(tlds);
    }

    private static readTlds(packet: Packet): void {
        const count: number = packet.g4();
        for (let index: number = 0; index < count; index++) {
            this.tldStrictness[index] = packet.g1();
            this.tlds[index] = new Uint16Array(packet.g1()).map((): number => packet.g1());
        }
    }

    private static readBadWords(packet: Packet): void {
        const count: number = packet.g4();
        for (let index: number = 0; index < count; index++) {
            this.badWords[index] = new Uint16Array(packet.g1()).map((): number => packet.g1());
            const exceptions: number[][] = new Array(packet.g1()).fill([]).map((): number[] => [packet.g1b(), packet.g1b()]);
            if (exceptions.length > 0) {
                this.badWordExceptions[index] = exceptions;
            }
        }
    }

    private static readDomains(packet: Packet): void {
        const count: number = packet.g4();
        for (let index: number = 0; index < count; index++) {
            this.domains[index] = new Uint16Array(packet.g1()).map((): number => packet.g1());
        }
    }

    private static readFragments(packet: Packet): void {
        const count: number = packet.g4();
        for (let index: number = 0; index < count; index++) {
            this.knownFragments[index] = packet.g2();
        }
    }

    private static filterTlds(chars: string[]): void {
        const maskedDots: string[] = [...chars];
        const maskedSlashes: string[] = [...chars];
        this.filterWord(null, maskedDots, this.DOT);
        this.filterWord(null, maskedSlashes, this.SLASH);
        for (let index: number = 0; index < this.tlds.length; index++) {
            this.filterTld(maskedSlashes, this.tldStrictness[index], chars, this.tlds[index], maskedDots);
        }
    }

    private static filterBadWords(chars: string[]): void {
        for (let pass: number = 0; pass < 2; pass++) {
            for (let index: number = this.badWords.length - 1; index >= 0; index--) {
                this.filterWord(this.badWordExceptions[index], chars, this.badWords[index]);
            }
        }
    }

    private static filterDomains(chars: string[]): void {
        const maskedAts: string[] = [...chars];
        const maskedDots: string[] = [...chars];
        this.filterWord(null, maskedAts, this.AT);
        this.filterWord(null, maskedDots, this.DOT);
        for (let index: number = this.domains.length - 1; index >= 0; index--) {
            this.filterDomain(maskedDots, maskedAts, this.domains[index], chars);
        }
    }

    private static filterIpAddresses(chars: string[]): void {
        let searchIndex: number = 0;
        let octetCount: number = 0;
        let addressStart: number = 0;
        while (true) {
            const octetStart: number = this.indexOfDigit(chars, searchIndex);
            if (octetStart === -1) {
                return;
            }

            let foundLetter: boolean = false;
            for (let index: number = searchIndex; index >= 0 && index < octetStart && !foundLetter; index++) {
                if (!this.isSymbol(chars[index]) && !this.isFiller(chars[index])) {
                    foundLetter = true;
                }
            }

            if (foundLetter) {
                octetCount = 0;
            }

            if (octetCount === 0) {
                addressStart = octetStart;
            }

            searchIndex = this.indexOfNonDigit(octetStart, chars);

            let octet: number = 0;
            for (let index: number = octetStart; index < searchIndex; index++) {
                octet = octet * 10 + chars[index].charCodeAt(0) - 48;
            }

            if (octet <= 255 && searchIndex - octetStart <= 8) {
                octetCount++;
            } else {
                octetCount = 0;
            }

            if (octetCount === 4) {
                this.maskChars(addressStart, searchIndex, chars);
                octetCount = 0;
            }
        }
    }

    private static isKnownFragment(fragment: string[]): boolean {
        if (this.isAllDigits(fragment)) {
            return true;
        }

        const id: number = this.encodeFragment(fragment);
        const knownFragments: number[] = this.knownFragments;
        const knownCount: number = knownFragments.length;

        if (id === knownFragments[0] || id === knownFragments[knownCount - 1]) {
            return true;
        }

        let low: number = 0;
        let high: number = knownCount - 1;

        while (low <= high) {
            const mid: number = ((low + high) / 2) | 0;
            if (id === knownFragments[mid]) {
                return true;
            } else if (id < knownFragments[mid]) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return false;
    }

    private static encodeFragment(fragment: string[]): number {
        if (fragment.length > 6) {
            return 0;
        }
        let id: number = 0;
        for (let index: number = 0; index < fragment.length; index++) {
            const char: string = fragment[fragment.length - index - 1];
            if (this.isLowercase(char)) {
                id = id * 38 + char.charCodeAt(0) + 1 - 'a'.charCodeAt(0);
            } else if (char === "'") {
                id = id * 38 + 27;
            } else if (this.isDigit(char)) {
                id = id * 38 + char.charCodeAt(0) + 28 - '0'.charCodeAt(0);
            } else if (char !== '\u0000') {
                return 0;
            }
        }
        return id;
    }

    private static indexOfDigit(chars: string[], start: number): number {
        for (let index: number = start; index < chars.length && index >= 0; index++) {
            if (this.isDigit(chars[index])) {
                return index;
            }
        }
        return -1;
    }

    private static indexOfNonDigit(start: number, chars: string[]): number {
        for (let index: number = start; index < chars.length && index >= 0; index++) {
            if (!this.isDigit(chars[index])) {
                return index;
            }
        }
        return chars.length;
    }

    private static getDomainLookalikeLength(nextChar: string, targetChar: string, currentChar: string): number {
        if (targetChar === currentChar) {
            return 1;
        } else if (targetChar === 'o' && currentChar === '0') {
            return 1;
        } else if (targetChar === 'o' && currentChar === '(' && nextChar === ')') {
            return 2;
        } else if (targetChar === 'c' && (currentChar === '(' || currentChar === '<' || currentChar === '[')) {
            return 1;
        } else if (targetChar === 'e' && currentChar === '€') {
            return 1;
        } else if (targetChar === 's' && currentChar === '$') {
            return 1;
        } else if (targetChar === 'l' && currentChar === 'i') {
            return 1;
        }
        return 0;
    }

    private static filterDomain(maskedDots: string[], maskedAts: string[], domain: Uint16Array, chars: string[]): void {
        const domainLength: number = domain.length;
        const charsLength: number = chars.length;
        let step: number;
        for (let start: number = 0; start <= charsLength - domainLength; start += step) {
            const { matched, end, step: matchStep } = this.matchDomain(start, domain, chars);
            step = matchStep;
            if (!matched) {
                continue;
            }
            const atStatus: number = this.getSymbolStatusBefore(start, chars, 3, maskedAts, ['@']);
            const dotStatus: number = this.getSymbolStatusAfter(end - 1, chars, 3, maskedDots, ['.', ',']);
            const shouldFilter: boolean = atStatus > 2 || dotStatus > 2;
            if (!shouldFilter) {
                continue;
            }
            this.maskChars(start, end, chars);
        }
    }

    private static matchDomain(
        start: number,
        domain: Uint16Array,
        chars: string[]
    ): {
        matched: boolean;
        end: number;
        step: number;
    } {
        const domainLength: number = domain.length;
        let end: number = start;
        let domainIndex: number = 0;
        let step: number = 1;

        while (end < chars.length) {
            const currentChar: string = chars[end];
            const nextChar: string = end + 1 < chars.length ? chars[end + 1] : '\u0000';
            let charLength: number;

            if (domainIndex < domainLength && (charLength = this.getDomainLookalikeLength(nextChar, String.fromCharCode(domain[domainIndex]), currentChar)) > 0) {
                end += charLength;
                domainIndex++;
            } else {
                if (domainIndex === 0) break;
                const repeatLength: number = this.getDomainLookalikeLength(nextChar, String.fromCharCode(domain[domainIndex - 1]), currentChar);

                if (repeatLength > 0) {
                    end += repeatLength;
                    if (domainIndex === 1) step++;
                } else {
                    if (domainIndex >= domainLength || !this.isSymbol(currentChar)) break;
                    end++;
                }
            }
        }

        return { matched: domainIndex >= domainLength, end, step };
    }

    private static filterWord(exceptions: number[][] | null, chars: string[], word: Uint16Array): void {
        if (word.length > chars.length) {
            return;
        }
        let step: number;
        for (let start: number = 0; start <= chars.length - word.length; start += step) {
            let end: number = start;
            const { end: matchEnd, wordIndex, hasSymbolFiller, hasDigitLookalike, hasDigitFiller, step: matchStep } = this.matchWord(chars, word, end);
            end = matchEnd;
            step = matchStep;
            let charBefore: string = chars[end];
            let charAfter: string = end + 1 < chars.length ? chars[end + 1] : '\u0000';
            if (!(wordIndex >= word.length && (!hasDigitLookalike || !hasDigitFiller))) {
                continue;
            }
            let shouldFilter: boolean = true;
            let fragmentStart: number;
            if (hasSymbolFiller) {
                let hasBoundaryBefore: boolean = false;
                let hasBoundaryAfter: boolean = false;
                if (start - 1 < 0 || (this.isSymbol(chars[start - 1]) && chars[start - 1] !== "'")) {
                    hasBoundaryBefore = true;
                }
                if (end >= chars.length || (this.isSymbol(chars[end]) && chars[end] !== "'")) {
                    hasBoundaryAfter = true;
                }
                if (!hasBoundaryBefore || !hasBoundaryAfter) {
                    let foundUnknownFragment: boolean = false;
                    fragmentStart = start - 2;
                    if (hasBoundaryBefore) {
                        fragmentStart = start;
                    }
                    while (!foundUnknownFragment && fragmentStart < end) {
                        if (fragmentStart >= 0 && (!this.isSymbol(chars[fragmentStart]) || chars[fragmentStart] === "'")) {
                            const fragment: string[] = [];
                            let fragmentLength: number;
                            for (fragmentLength = 0; fragmentLength < 3 && fragmentStart + fragmentLength < chars.length && (!this.isSymbol(chars[fragmentStart + fragmentLength]) || chars[fragmentStart + fragmentLength] === "'"); fragmentLength++) {
                                fragment[fragmentLength] = chars[fragmentStart + fragmentLength];
                            }
                            let isFullFragment: boolean = true;
                            if (fragmentLength === 0) {
                                isFullFragment = false;
                            }
                            if (fragmentLength < 3 && fragmentStart - 1 >= 0 && (!this.isSymbol(chars[fragmentStart - 1]) || chars[fragmentStart - 1] === "'")) {
                                isFullFragment = false;
                            }
                            if (isFullFragment && !this.isKnownFragment(fragment)) {
                                foundUnknownFragment = true;
                            }
                        }
                        fragmentStart++;
                    }
                    if (!foundUnknownFragment) {
                        shouldFilter = false;
                    }
                }
            } else {
                charBefore = ' ';
                if (start - 1 >= 0) {
                    charBefore = chars[start - 1];
                }
                charAfter = ' ';
                if (end < chars.length) {
                    charAfter = chars[end];
                }
                const codeBefore: number = this.encodeAdjacentChar(charBefore);
                const codeAfter: number = this.encodeAdjacentChar(charAfter);
                if (exceptions && this.isException(codeBefore, exceptions, codeAfter)) {
                    shouldFilter = false;
                }
            }
            if (!shouldFilter) {
                continue;
            }
            let digitCount: number = 0;
            let letterCount: number = 0;
            let lastLetterIndex: number = -1;
            for (let index: number = start; index < end; index++) {
                if (this.isDigit(chars[index])) {
                    digitCount++;
                } else if (this.isLetter(chars[index])) {
                    letterCount++;
                    lastLetterIndex = index;
                }
            }
            if (lastLetterIndex > -1) {
                digitCount -= end - lastLetterIndex - 1;
            }
            if (digitCount <= letterCount) {
                this.maskChars(start, end, chars);
            } else {
                step = 1;
            }
        }
    }

    private static matchWord(
        chars: string[],
        word: Uint16Array,
        start: number
    ): {
        end: number;
        wordIndex: number;
        hasSymbolFiller: boolean;
        hasDigitLookalike: boolean;
        hasDigitFiller: boolean;
        step: number;
    } {
        let index: number = start;
        let step: number = 1;
        let wordIndex: number = 0;
        let fillerCount: number = 0;
        let hasSymbolFiller: boolean = false;
        let hasDigitLookalike: boolean = false;
        let hasDigitFiller: boolean = false;

        for (; index < chars.length && !(hasDigitLookalike && hasDigitFiller); ) {
            if (index >= chars.length || (hasDigitLookalike && hasDigitFiller)) {
                break;
            }
            const currentChar: string = chars[index];
            const nextChar: string = index + 1 < chars.length ? chars[index + 1] : '\u0000';
            let charLength: number;

            if (wordIndex < word.length && (charLength = this.getLookalikeLength(nextChar, String.fromCharCode(word[wordIndex]), currentChar)) > 0) {
                if (charLength === 1 && this.isDigit(currentChar)) {
                    hasDigitLookalike = true;
                }
                if (charLength === 2 && (this.isDigit(currentChar) || this.isDigit(nextChar))) {
                    hasDigitLookalike = true;
                }
                index += charLength;
                wordIndex++;
            } else {
                if (wordIndex === 0) {
                    break;
                }
                let repeatLength: number;
                if ((repeatLength = this.getLookalikeLength(nextChar, String.fromCharCode(word[wordIndex - 1]), currentChar)) > 0) {
                    index += repeatLength;
                    if (wordIndex === 1) {
                        step++;
                    }
                } else {
                    if (wordIndex >= word.length || !this.isFiller(currentChar)) {
                        break;
                    }
                    if (this.isSymbol(currentChar) && currentChar !== "'") {
                        hasSymbolFiller = true;
                    }
                    if (this.isDigit(currentChar)) {
                        hasDigitFiller = true;
                    }
                    index++;
                    fillerCount++;
                    if ((((fillerCount * 100) / (index - start)) | 0) > 90) {
                        break;
                    }
                }
            }
        }
        return { end: index, wordIndex, hasSymbolFiller, hasDigitLookalike, hasDigitFiller, step };
    }

    private static getLookalikeLength(nextChar: string, targetChar: string, currentChar: string): number {
        if (targetChar === currentChar) {
            return 1;
        }
        if (targetChar >= 'a' && targetChar <= 'm') {
            if (targetChar === 'a') {
                if (currentChar !== '4' && currentChar !== '@' && currentChar !== '^') {
                    if (currentChar === '/' && nextChar === '\\') {
                        return 2;
                    }
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'b') {
                if (currentChar !== '6' && currentChar !== '8') {
                    if ((currentChar === '1' && nextChar === '3') || (currentChar === 'i' && nextChar === '3')) {
                        return 2;
                    }
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'c') {
                if (currentChar !== '(' && currentChar !== '<' && currentChar !== '{' && currentChar !== '[') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'd') {
                if ((currentChar === '[' && nextChar === ')') || (currentChar === 'i' && nextChar === ')')) {
                    return 2;
                }
                return 0;
            }
            if (targetChar === 'e') {
                if (currentChar !== '3' && currentChar !== '€') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'f') {
                if (currentChar === 'p' && nextChar === 'h') {
                    return 2;
                }
                if (currentChar === '£') {
                    return 1;
                }
                return 0;
            }
            if (targetChar === 'g') {
                if (currentChar !== '9' && currentChar !== '6' && currentChar !== 'q') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'h') {
                if (currentChar === '#') {
                    return 1;
                }
                return 0;
            }
            if (targetChar === 'i') {
                if (currentChar !== 'y' && currentChar !== 'l' && currentChar !== 'j' && currentChar !== '1' && currentChar !== '!' && currentChar !== ':' && currentChar !== ';' && currentChar !== '|') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'j') {
                return 0;
            }
            if (targetChar === 'k') {
                return 0;
            }
            if (targetChar === 'l') {
                if (currentChar !== '1' && currentChar !== '|' && currentChar !== 'i') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'm') {
                return 0;
            }
        }
        if (targetChar >= 'n' && targetChar <= 'z') {
            if (targetChar === 'n') {
                return 0;
            }
            if (targetChar === 'o') {
                if (currentChar !== '0' && currentChar !== '*') {
                    if ((currentChar !== '(' || nextChar !== ')') && (currentChar !== '[' || nextChar !== ']') && (currentChar !== '{' || nextChar !== '}') && (currentChar !== '<' || nextChar !== '>')) {
                        return 0;
                    }
                    return 2;
                }
                return 1;
            }
            if (targetChar === 'p') {
                return 0;
            }
            if (targetChar === 'q') {
                return 0;
            }
            if (targetChar === 'r') {
                return 0;
            }
            if (targetChar === 's') {
                if (currentChar !== '5' && currentChar !== 'z' && currentChar !== '$' && currentChar !== '2') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 't') {
                if (currentChar !== '7' && currentChar !== '+') {
                    return 0;
                }
                return 1;
            }
            if (targetChar === 'u') {
                if (currentChar === 'v') {
                    return 1;
                }
                if ((currentChar !== '\\' || nextChar !== '/') && (currentChar !== '\\' || nextChar !== '|') && (currentChar !== '|' || nextChar !== '/')) {
                    return 0;
                }
                return 2;
            }
            if (targetChar === 'v') {
                if ((currentChar !== '\\' || nextChar !== '/') && (currentChar !== '\\' || nextChar !== '|') && (currentChar !== '|' || nextChar !== '/')) {
                    return 0;
                }
                return 2;
            }
            if (targetChar === 'w') {
                if (currentChar === 'v' && nextChar === 'v') {
                    return 2;
                }
                return 0;
            }
            if (targetChar === 'x') {
                if ((currentChar !== ')' || nextChar !== '(') && (currentChar !== '}' || nextChar !== '{') && (currentChar !== ']' || nextChar !== '[') && (currentChar !== '>' || nextChar !== '<')) {
                    return 0;
                }
                return 2;
            }
            if (targetChar === 'y') {
                return 0;
            }
            if (targetChar === 'z') {
                return 0;
            }
        }
        if (targetChar >= '0' && targetChar <= '9') {
            if (targetChar === '0') {
                if (currentChar === 'o' || currentChar === 'O') {
                    return 1;
                } else if ((currentChar !== '(' || nextChar !== ')') && (currentChar !== '{' || nextChar !== '}') && (currentChar !== '[' || nextChar !== ']')) {
                    return 0;
                } else {
                    return 2;
                }
            } else if (targetChar === '1') {
                return currentChar === 'l' ? 1 : 0;
            } else {
                return 0;
            }
        } else if (targetChar === ',') {
            return currentChar === '.' ? 1 : 0;
        } else if (targetChar === '.') {
            return currentChar === ',' ? 1 : 0;
        } else if (targetChar === '!') {
            return currentChar === 'i' ? 1 : 0;
        }
        return 0;
    }

    private static isException(codeBefore: number, exceptions: number[][], codeAfter: number): boolean {
        let low: number = 0;
        let high: number = exceptions.length - 1;

        while (low <= high) {
            const mid: number = ((low + high) / 2) | 0;
            if (exceptions[mid][0] === codeBefore && exceptions[mid][1] === codeAfter) {
                return true;
            } else if (codeBefore < exceptions[mid][0] || (codeBefore === exceptions[mid][0] && codeAfter < exceptions[mid][1])) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        }
        return false;
    }

    private static encodeAdjacentChar(char: string): number {
        if (this.isLowercase(char)) {
            return char.charCodeAt(0) + 1 - 'a'.charCodeAt(0);
        } else if (char === "'") {
            return 28;
        } else if (this.isDigit(char)) {
            return char.charCodeAt(0) + 29 - '0'.charCodeAt(0);
        }
        return 27;
    }

    private static filterTld(maskedSlashes: string[], strictness: number, chars: string[], tld: Uint16Array, maskedDots: string[]): void {
        if (tld.length > chars.length) {
            return;
        }
        let step: number;
        for (let start: number = 0; start <= chars.length - tld.length; start += step) {
            const { end, tldIndex, step: matchStep } = this.matchTld(chars, tld, start);
            step = matchStep;
            if (tldIndex < tld.length) {
                continue;
            }
            let shouldFilter: boolean = false;
            const dotStatus: number = this.getSymbolStatusBefore(start, chars, 3, maskedDots, [',', '.']);
            const slashStatus: number = this.getSymbolStatusAfter(end - 1, chars, 5, maskedSlashes, ['\\', '/']);
            if (strictness === 1 && dotStatus > 0 && slashStatus > 0) {
                shouldFilter = true;
            }
            if (strictness === 2 && ((dotStatus > 2 && slashStatus > 0) || (dotStatus > 0 && slashStatus > 2))) {
                shouldFilter = true;
            }
            if (strictness === 3 && dotStatus > 0 && slashStatus > 2) {
                shouldFilter = true;
            }
            if (!shouldFilter) {
                continue;
            }
            let maskStart: number = start;
            let maskEnd: number = end - 1;
            let found: boolean = false;
            let scanIndex: number;
            if (dotStatus > 2) {
                if (dotStatus === 4) {
                    found = false;
                    for (scanIndex = start - 1; scanIndex >= 0; scanIndex--) {
                        if (found) {
                            if (maskedDots[scanIndex] !== '*') {
                                break;
                            }
                            maskStart = scanIndex;
                        } else if (maskedDots[scanIndex] === '*') {
                            maskStart = scanIndex;
                            found = true;
                        }
                    }
                }
                found = false;
                for (scanIndex = maskStart - 1; scanIndex >= 0; scanIndex--) {
                    if (found) {
                        if (this.isSymbol(chars[scanIndex])) {
                            break;
                        }
                        maskStart = scanIndex;
                    } else if (!this.isSymbol(chars[scanIndex])) {
                        found = true;
                        maskStart = scanIndex;
                    }
                }
            }
            if (slashStatus > 2) {
                if (slashStatus === 4) {
                    found = false;
                    for (scanIndex = maskEnd + 1; scanIndex < chars.length; scanIndex++) {
                        if (found) {
                            if (maskedSlashes[scanIndex] !== '*') {
                                break;
                            }
                            maskEnd = scanIndex;
                        } else if (maskedSlashes[scanIndex] === '*') {
                            maskEnd = scanIndex;
                            found = true;
                        }
                    }
                }
                found = false;
                for (scanIndex = maskEnd + 1; scanIndex < chars.length; scanIndex++) {
                    if (found) {
                        if (this.isSymbol(chars[scanIndex])) {
                            break;
                        }
                        maskEnd = scanIndex;
                    } else if (!this.isSymbol(chars[scanIndex])) {
                        found = true;
                        maskEnd = scanIndex;
                    }
                }
            }
            this.maskChars(maskStart, maskEnd + 1, chars);
        }
    }

    private static matchTld(
        chars: string[],
        tld: Uint16Array,
        end: number
    ): {
        end: number;
        tldIndex: number;
        step: number;
    } {
        let tldIndex: number = 0;
        let step: number = 1;
        while (end < chars.length) {
            const currentChar: string = chars[end];
            const nextChar: string = end + 1 < chars.length ? chars[end + 1] : '\u0000';
            let charLength: number;

            if (tldIndex < tld.length && (charLength = this.getDomainLookalikeLength(nextChar, String.fromCharCode(tld[tldIndex]), currentChar)) > 0) {
                end += charLength;
                tldIndex++;
            } else {
                if (tldIndex === 0) {
                    break;
                }
                let repeatLength: number;
                if ((repeatLength = this.getDomainLookalikeLength(nextChar, String.fromCharCode(tld[tldIndex - 1]), currentChar)) > 0) {
                    end += repeatLength;
                    if (tldIndex === 1) {
                        step++;
                    }
                } else {
                    if (tldIndex >= tld.length || !this.isSymbol(currentChar)) {
                        break;
                    }
                    end++;
                }
            }
        }
        return { end, tldIndex, step };
    }

    private static isSymbol(char: string): boolean {
        return !this.isLetter(char) && !this.isDigit(char);
    }

    private static isFiller(char: string): boolean {
        return this.isLowercase(char) ? char === 'v' || char === 'x' || char === 'j' || char === 'q' || char === 'z' : true;
    }

    private static isLetter(char: string): boolean {
        return this.isLowercase(char) || this.isUppercase(char);
    }

    private static isDigit(char: string): boolean {
        return char >= '0' && char <= '9';
    }

    private static isLowercase(char: string): boolean {
        return char >= 'a' && char <= 'z';
    }

    private static isUppercase(char: string): boolean {
        return char >= 'A' && char <= 'Z';
    }

    private static isAllDigits(chars: string[]): boolean {
        for (let index: number = 0; index < chars.length; index++) {
            if (!this.isDigit(chars[index]) && chars[index] !== '\u0000') {
                return false;
            }
        }
        return true;
    }

    private static maskChars(start: number, end: number, chars: string[]): void {
        for (let index: number = start; index < end; index++) {
            chars[index] = '*';
        }
    }

    private static countMaskedBefore(maskedChars: string[], offset: number): number {
        let count: number = 0;
        for (let index: number = offset - 1; index >= 0 && this.isSymbol(maskedChars[index]); index--) {
            if (maskedChars[index] === '*') {
                count++;
            }
        }
        return count;
    }

    private static countMaskedAfter(maskedChars: string[], offset: number): number {
        let count: number = 0;
        for (let index: number = offset + 1; index < maskedChars.length && this.isSymbol(maskedChars[index]); index++) {
            if (maskedChars[index] === '*') {
                count++;
            }
        }
        return count;
    }

    private static getMaskedSymbolStatus(chars: string[], maskedChars: string[], offset: number, minMasked: number, before: boolean): number {
        const maskedCount: number = before ? this.countMaskedBefore(maskedChars, offset) : this.countMaskedAfter(maskedChars, offset);
        if (maskedCount >= minMasked) {
            return 4;
        } else if (this.isSymbol(before ? chars[offset - 1] : chars[offset + 1])) {
            return 1;
        }
        return 0;
    }

    private static getSymbolStatusBefore(offset: number, chars: string[], minMasked: number, maskedChars: string[], symbols: string[]): number {
        if (offset === 0) {
            return 2;
        }
        for (let index: number = offset - 1; index >= 0 && this.isSymbol(chars[index]); index--) {
            if (symbols.includes(chars[index])) {
                return 3;
            }
        }
        return this.getMaskedSymbolStatus(chars, maskedChars, offset, minMasked, true);
    }

    private static getSymbolStatusAfter(offset: number, chars: string[], minMasked: number, maskedChars: string[], symbols: string[]): number {
        if (offset + 1 === chars.length) {
            return 2;
        }
        for (let index: number = offset + 1; index < chars.length && this.isSymbol(chars[index]); index++) {
            if (symbols.includes(chars[index])) {
                return 3;
            }
        }
        return this.getMaskedSymbolStatus(chars, maskedChars, offset, minMasked, false);
    }

    private static normalizeChars(chars: string[]): void {
        let writeIndex: number = 0;
        for (let index: number = 0; index < chars.length; index++) {
            if (this.isCharAllowed(chars[index])) {
                chars[writeIndex] = chars[index];
            } else {
                chars[writeIndex] = ' ';
            }
            if (writeIndex === 0 || chars[writeIndex] !== ' ' || chars[writeIndex - 1] !== ' ') {
                writeIndex++;
            }
        }
        for (let index: number = writeIndex; index < chars.length; index++) {
            chars[index] = ' ';
        }
    }

    private static isCharAllowed(char: string): boolean {
        return (char >= ' ' && char <= '\u007f') || char === ' ' || char === '\n' || char === '\t' || char === '£' || char === '€';
    }

    private static restoreUppercase(chars: string[], original: string[]): void {
        for (let index: number = 0; index < original.length; index++) {
            if (chars[index] !== '*' && this.isUppercase(original[index])) {
                chars[index] = original[index];
            }
        }
    }

    private static lowercaseMidWord(chars: string[]): void {
        let allowUppercase: boolean = true;
        for (let index: number = 0; index < chars.length; index++) {
            const char: string = chars[index];
            if (!this.isLetter(char)) {
                allowUppercase = true;
            } else if (allowUppercase) {
                if (this.isLowercase(char)) {
                    allowUppercase = false;
                }
            } else if (this.isUppercase(char)) {
                chars[index] = String.fromCharCode(char.charCodeAt(0) + 'a'.charCodeAt(0) - 65);
            }
        }
    }
}
