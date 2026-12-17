/**
 * CMP 101 - Assignment 3: Descriptive Statistics Library
 *
 * Implements 13 core statistical procedures using arrays, repetition control
 * structures, and modular function reuse without mutating input arrays.
 *
 * Conventions:
 * - Quartiles (IQR): Tukey exclusive median-of-halves (Q1 = median of lower
 *   half, Q3 = median of upper half, excluding the middle value when N is odd).
 * - Variance, Standard Deviation, Skewness, and Kurtosis: Sample formulas
 *   matching standard spreadsheet functions (VAR.S, STDEV.S, SKEW, KURT).
 * - Mode: Returns a sorted array of all values sharing the highest frequency
 *   (> 1), or an empty array [] when no value repeats (no mode).
 */

// Each dataset uses one type throughout: Number or BigInt.
function isExactInteger(value) {
    return typeof value === "bigint" || Number.isSafeInteger(value);
}

/**
 * Internal helper: returns an ascending numerically sorted copy of an array
 * without modifying the original input array.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @returns {number[]|bigint[]} Sorted copy in ascending numeric order.
 */
function copyAndSortAscending(array) {
    var n = findN(array);
    var copy = [];
    for (var i = 0; i < n; i++) {
        copy.push(array[i]);
    }
    copy.sort(function (a, b) {
        return a < b ? -1 : (a > b ? 1 : 0);
    });
    return copy;
}

/**
 * Internal helper: computes the sum of ((x_i - mean) / sd)^power across all
 * elements in the array. Used for the floating-point fallback.
 *
 * @param {number[]} array - Array of numeric values.
 * @param {number} mean - Sample mean.
 * @param {number} sd - Sample standard deviation (must be > 0).
 * @param {number} power - Exponent to apply to each standardized deviation.
 * @returns {number} Sum of standardized deviations raised to the given power.
 */
function sumStandardizedDeviations(array, mean, sd, power) {
    var n = findN(array);
    var total = 0;
    for (var i = 0; i < n; i++) {
        var z = (array[i] - mean) / sd;
        total += Math.pow(z, power);
    }
    return total;
}

/**
 * Returns the number of values (N) in the array.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @returns {number} Count of elements in the array.
 */
function findN(array) {
    if (!Array.isArray(array)) {
        return 0;
    }
    return array.length;
}

/**
 * Computes the summation of all numeric values in the array.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Request a BigInt for exact integer inputs.
 * @returns {number|bigint} Sum of all elements (0 for an empty array).
 */
function findSum(array, exact = false) {
    var n = findN(array);
    if (n && array.every(isExactInteger)) {
        var total = 0n;
        for (var j = 0; j < n; j++) total += BigInt(array[j]);
        return exact ? total : Number(total);
    }
    var sum = 0;
    for (var i = 0; i < n; i++) {
        sum += array[i];
    }
    return sum;
}

/**
 * Computes the arithmetic mean of the array.
 * Reuses findN and findSum.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Keep integer arithmetic until display.
 * @returns {number|Object} Mean, exact fraction, or NaN for an empty array.
 */
function findMean(array, exact = false) {
    var n = findN(array);
    if (n === 0) {
        return NaN;
    }
    var sum = findSum(array, true);
    if (typeof sum !== "bigint") return sum / n;
    var count = BigInt(n);
    if (exact) return { numerator: sum, denominator: count };
    return Number(sum / count) + Number(sum % count) / n;
}

/**
 * Computes the median (middle value for odd N, or midpoint of the two middle
 * values for even N) of a sorted copy of the array.
 * Reuses findN and copyAndSortAscending.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Keep twice the median for exact subtraction.
 * @returns {number|Object} Median, fraction, or NaN for an empty array.
 */
function findMedian(array, exact = false) {
    var n = findN(array);
    if (n === 0) {
        return NaN;
    }
    var sorted = copyAndSortAscending(array);
    var mid = Math.floor(n / 2);
    // For odd n the two indices refer to the same observation.
    var left = sorted[Math.floor((n - 1) / 2)];
    var right = sorted[mid];
    if (isExactInteger(left) && isExactInteger(right)) {
        var pairSum = BigInt(left) + BigInt(right);
        if (exact) return { numerator: pairSum, denominator: 2n };
        return Number(pairSum / 2n) + Number(pairSum % 2n) / 2;
    }
    return n % 2 === 1 ? right : (left + right) / 2;
}

/**
 * Finds the mode(s) — the value(s) that occur most frequently in the array.
 * Reuses findN, copyAndSortAscending, and findMax.
 *
 * Returns an ascending array of modal values when the highest frequency is
 * greater than 1, or an empty array [] if no value repeats (no mode).
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @returns {number[]|bigint[]} Array of modal values (empty if there is no mode).
 */
function findMode(array) {
    var n = findN(array);
    if (n === 0) {
        return [];
    }

    var sorted = copyAndSortAscending(array);
    var uniqueValues = [];
    var frequencies = [];

    var currentValue = sorted[0];
    var currentCount = 1;

    for (var i = 1; i < n; i++) {
        if (sorted[i] === currentValue) {
            currentCount++;
        } else {
            uniqueValues.push(currentValue);
            frequencies.push(currentCount);
            currentValue = sorted[i];
            currentCount = 1;
        }
    }
    uniqueValues.push(currentValue);
    frequencies.push(currentCount);

    var maxFrequency = findMax(frequencies);
    if (maxFrequency <= 1) {
        return [];
    }

    var modes = [];
    var uniqueCount = findN(uniqueValues);
    for (var j = 0; j < uniqueCount; j++) {
        if (frequencies[j] === maxFrequency) {
            modes.push(uniqueValues[j]);
        }
    }
    return modes;
}

/**
 * Finds the highest (maximum) value in the array.
 * Reuses findN.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @returns {number|bigint} Maximum value, or NaN if the array is empty.
 */
function findMax(array) {
    var n = findN(array);
    if (n === 0) {
        return NaN;
    }
    var max = array[0];
    for (var i = 1; i < n; i++) {
        if (array[i] > max) {
            max = array[i];
        }
    }
    return max;
}

/**
 * Finds the lowest (minimum) value in the array.
 * Reuses findN.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @returns {number|bigint} Minimum value, or NaN if the array is empty.
 */
function findMin(array) {
    var n = findN(array);
    if (n === 0) {
        return NaN;
    }
    var min = array[0];
    for (var i = 1; i < n; i++) {
        if (array[i] < min) {
            min = array[i];
        }
    }
    return min;
}

/**
 * Computes the range (maximum minus minimum) of the array.
 * Reuses findMax and findMin.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Use BigInt for the difference of exact integers.
 * @returns {number|bigint} Range, or NaN for an empty array.
 */
function findRange(array, exact = false) {
    if (findN(array) === 0) {
        return NaN;
    }
    var high = findMax(array);
    var low = findMin(array);
    if (isExactInteger(high) && isExactInteger(low)) {
        var difference = BigInt(high) - BigInt(low);
        return exact ? difference : Number(difference);
    }
    return high - low;
}

/**
 * Computes the Interquartile Range (IQR = Q3 - Q1) using Tukey's exclusive
 * median-of-halves method. Splits the sorted data into lower and upper halves
 * (excluding the center median when N is odd) and reuses findMedian for Q1 & Q3.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Retain half units until display.
 * @returns {number|Object} Interquartile range, fraction, or NaN if N < 2.
 */
function findInterquartileRange(array, exact = false) {
    var n = findN(array);
    if (n < 2) {
        return NaN;
    }

    var sorted = copyAndSortAscending(array);
    var halfSize = Math.floor(n / 2);
    var upperStart = (n % 2 === 0) ? halfSize : halfSize + 1;

    var lowerHalf = [];
    for (var i = 0; i < halfSize; i++) {
        lowerHalf.push(sorted[i]);
    }

    var upperHalf = [];
    for (var j = upperStart; j < n; j++) {
        upperHalf.push(sorted[j]);
    }

    var integers = array.every(isExactInteger);
    var q1 = findMedian(lowerHalf, integers);
    var q3 = findMedian(upperHalf, integers);
    if (!integers) return q3 - q1;
    // Both fractions have denominator 2, even for odd-length halves.
    var difference = q3.numerator - q1.numerator;
    if (exact) return { numerator: difference, denominator: 2n };
    return Number(difference) / 2;
}

/**
 * Computes the sample variance: s^2 = (1 / (N - 1)) * sum((x_i - mean)^2).
 * Matches VAR.S. Uses findN, findSum and the findMean fallback.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Keep integer arithmetic until display.
 * @returns {number|Object} Sample variance, exact fraction, or NaN if N < 2.
 */
function findVariance(array, exact = false) {
    var n = findN(array);
    if (n < 2) {
        return NaN;
    }

    var sum = findSum(array, true);
    if (typeof sum === "bigint") {
        var count = BigInt(n);
        var squares = 0n;
        for (var j = 0; j < n; j++) {
            var x = BigInt(array[j]);
            squares += x * x;
        }
        var num = count * squares - sum * sum;
        var den = count * (count - 1n);
        if (exact) return { numerator: num, denominator: den };
        return Number(num) / Number(den);
    }

    var mean = findMean(array);
    var sumSquaredDiffs = 0;
    for (var i = 0; i < n; i++) {
        var diff = array[i] - mean;
        sumSquaredDiffs += diff * diff;
    }
    return sumSquaredDiffs / (n - 1);
}

/**
 * Computes the sample standard deviation: s = sqrt(findVariance(array)).
 * Matches spreadsheet STDEV.S. Reuses findVariance.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Defer the square root until display.
 * @returns {number|Object} Standard deviation, exact root, or NaN if N < 2.
 */
function findStandardDeviation(array, exact = false) {
    var variance = findVariance(array, exact);
    if (typeof variance === "object") {
        return { numerator: variance.numerator, denominator: variance.denominator, rootSign: 1 };
    }
    return Math.sqrt(variance);
}

// For integer data, sum powers of d = n*x - sum(x) without division.
// Scaling all deviations by n cancels in skewness and kurtosis.
function integerMoments(array, power) {
    var sum = findSum(array, true);
    if (typeof sum !== "bigint") return null;
    var n = BigInt(array.length);
    var m2 = 0n;
    var higher = 0n;
    for (var i = 0; i < array.length; i++) {
        var d = n * BigInt(array[i]) - sum;
        var square = d * d;
        m2 += square;
        higher += square * (power === 3 ? d : square);
    }
    return { n: n, m2: m2, higher: higher };
}

/**
 * Computes the sample skewness (adjusted Fisher-Pearson coefficient, matching
 * spreadsheet SKEW):
 *   g1 = [N / ((N - 1) * (N - 2))] * sum(((x_i - mean) / s)^3)
 * Uses integerMoments for exact integers and standardized values otherwise.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Preserve the exact expression for display.
 * @returns {number|Object} Sample skewness, exact form, or NaN if undefined.
 */
function findSkewness(array, exact = false) {
    var n = findN(array);
    if (n < 3) {
        return NaN;
    }

    var m = integerMoments(array, 3);
    if (m) {
        if (m.m2 === 0n) return NaN;
        var count = m.n;
        // Store the square of the adjusted skewness and its sign separately.
        var sign = m.higher < 0n ? -1 : 1;
        var num = count ** 2n * (count - 1n) * m.higher ** 2n;
        var den = (count - 2n) ** 2n * m.m2 ** 3n;
        if (exact) return { numerator: num, denominator: den, rootSign: sign };
        return sign * Math.sqrt(Number(num) / Number(den));
    }

    var mean = findMean(array);
    var sd = findStandardDeviation(array);
    if (isNaN(sd) || sd === 0) {
        return NaN;
    }

    var sumCubedZ = sumStandardizedDeviations(array, mean, sd, 3);
    return (n / ((n - 1) * (n - 2))) * sumCubedZ;
}

/**
 * Computes the sample excess kurtosis (matching spreadsheet KURT):
 *   g2 = {[N * (N + 1)] / [(N - 1) * (N - 2) * (N - 3)]} * sum(((x_i - mean) / s)^4)
 *        - [3 * (N - 1)^2] / [(N - 2) * (N - 3)]
 * Uses integerMoments for exact integers and standardized values otherwise.
 *
 * @param {number[]|bigint[]} array - Values of one numeric type.
 * @param {boolean} [exact] - Preserve the exact expression for display.
 * @returns {number|Object} Sample excess kurtosis, exact form, or NaN if undefined.
 */
function findKurtosis(array, exact = false) {
    var n = findN(array);
    if (n < 4) {
        return NaN;
    }

    var m = integerMoments(array, 4);
    if (m) {
        if (m.m2 === 0n) return NaN;
        var count = m.n;
        // Combine the fourth moment and the sample correction before division.
        var num = count * (count + 1n) * (count - 1n) * m.higher
            - 3n * (count - 1n) ** 2n * m.m2 ** 2n;
        var den = (count - 2n) * (count - 3n) * m.m2 ** 2n;
        if (exact) return { numerator: num, denominator: den };
        return Number(num) / Number(den);
    }

    var mean = findMean(array);
    var sd = findStandardDeviation(array);
    if (isNaN(sd) || sd === 0) {
        return NaN;
    }

    var sumFourthZ = sumStandardizedDeviations(array, mean, sd, 4);
    var term1 = (n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3)) * sumFourthZ;
    var term2 = (3 * (n - 1) * (n - 1)) / ((n - 2) * (n - 3));
    return term1 - term2;
}

// Round 100 * sqrt(num / den) by comparing squares at the half-unit mark.
// This avoids a floating-point approximation on either side of a tie.
function roundedRootHundredths(num, den) {
    var scaled = 10000n * num;
    var low = 0n;
    var high = 1n;
    while (high * high * den <= scaled) high *= 2n;
    while (high - low > 1n) {
        var mid = (low + high) / 2n;
        if (mid * mid * den <= scaled) low = mid;
        else high = mid;
    }
    return 4n * scaled >= (2n * low + 1n) ** 2n * den ? low + 1n : low;
}

// Shared by the calculator and the live tests. Round ties away from zero.
function formatTwoDecimals(value) {
    if (typeof value === "bigint") return String(value) + ".00";
    if (value && typeof value.numerator === "bigint") {
        var num = value.numerator;
        var den = value.denominator;
        var magnitude = num < 0n ? -num : num;
        var cents = value.rootSign
            ? roundedRootHundredths(magnitude, den)
            : (magnitude * 100n + den / 2n) / den;
        var negative = value.rootSign === -1 || num < 0n;
        var sign = negative && cents !== 0n ? "-" : "";
        return sign + String(cents / 100n) + "." +
            String(cents % 100n).padStart(2, "0");
    }
    if (!Number.isFinite(value)) return "N/A";
    var result = value.toLocaleString("en-US", {
        useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    return result === "-0.00" ? "0.00" : result;
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        findN: findN,
        findSum: findSum,
        findMean: findMean,
        findMedian: findMedian,
        findMode: findMode,
        findMax: findMax,
        findMin: findMin,
        findRange: findRange,
        findInterquartileRange: findInterquartileRange,
        findVariance: findVariance,
        findStandardDeviation: findStandardDeviation,
        findSkewness: findSkewness,
        findKurtosis: findKurtosis,
        formatTwoDecimals: formatTwoDecimals
    };
}
