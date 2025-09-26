import { differenceInMinutes, differenceInSeconds, isAfter } from "date-fns";
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';


export const catchError = async <T>(promise: Promise<T>): Promise<[undefined, T] | [Error]> => {
    return promise
        .then((data) => {
            return [undefined, data] as [undefined, T];
        })
        .catch((error) => {
            return [error];
        });
};

export const catchErrorFn = async <T>(promise: Promise<T>): Promise<[undefined, T] | [Error]> => {
    return promise
        .then((data) => {
            return [undefined, data] as [undefined, T];
        })
        .catch((error) => {
            return [error];
        });
};

export const codeIsInvalid = (code: any) => {
    const invalid = !code || (code && (isAfter(new Date(), new Date(code?.expiryDate)) || code?.expired === true));
    return invalid;
};

export const compareHash = async (plainText: string, hash: string) => {
    const doesMatch = await bcrypt.compare(plainText, hash);
    return doesMatch;
};

export const hashString = async (plainPassword: string): Promise<string> => {
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltOrRounds);
    return hashedPassword;
};

export const generateUUID = () => {
    return uuidv4();
};

export const isDatePassed = (expiryDateString: string) => {
    let expiryDate = new Date(expiryDateString);
    let now = new Date();
    let expired = differenceInSeconds(now, expiryDate) >= 0;
    if (!expired) {
        return false;
    }
    return true;
};

export const getRangeWithDots = (current: number, last: number) => {
    var current = current,
        last = last,
        delta = 2,
        left = current - delta,
        right = current + delta + 1,
        range = [],
        rangeWithDots = [],
        l;

    for (let i = 1; i <= last; i++) {
        if (i == 1 || i == last || (i >= left && i < right)) {
            range.push(i);
        }
    }

    for (let i of range) {
        if (l) {
            if (i - l === 2) {
                rangeWithDots.push(l + 1);
            } else if (i - l !== 1) {
                rangeWithDots.push('...');
            }
        }
        rangeWithDots.push(i);
        l = i;
    }
    return rangeWithDots;
};

export const generateDigits = (length: number) => {
    var add = 1,
        max = 12 - add;
    if (length > max) {
        return generateDigits(max) + generateDigits(length - max);
    }
    max = Math.pow(10, length + add);
    var min = max / 10;
    var number = Math.floor(Math.random() * (max - min + 1)) + min;
    return ('' + number).substring(add);
};

export const waitFor = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export const sluggify = async (sluggifiable: string) => {
    const slugify = require('slugify');
    return slugify(sluggifiable, {
        replacement: process.env.SLUG_STRINGS_REPLACEMENT,
        remove: /[*+~.,()\/\\'"!:@]/g,
        lower: true,
        trim: true,
    });
};