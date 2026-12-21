// N - Number of elements
function findN(array) {
    return array.length;
}

// 1. Summation - Tính tổng
function findSum(array) {
    let sum = 0;

    for (let i = 0; i < array.length; i++) {
        sum += array[i];
    }

    return sum;
}

// 2. Mean - Tính trung bình cộng
function findMean(array) {
    return findSum(array) / array.length;
}

// 3. Median - Tính trung vị
function findMedian(array) {
    let sorted = [...array].sort((a, b) => a - b);
    let middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2;
    } else {
        return sorted[middle];
    }
}

// 4. Mode - Tìm giá trị xuất hiện nhiều nhất
function findMode(array) {
    let frequency = {};
    let maxCount = 0;
    let modes = [];

    for (let i = 0; i < array.length; i++) {
        let num = array[i];

        frequency[num] = (frequency[num] || 0) + 1;

        if (frequency[num] > maxCount) {
            maxCount = frequency[num];
        }
    }

    for (let num in frequency) {
        if (frequency[num] === maxCount) {
            modes.push(Number(num));
        }
    }

    if (maxCount <= 1) {
        return [];
    }

    return modes.sort((a, b) => a - b);
}

// 5. Maximum - Tìm số lớn nhất
function findMax(array) {
    let max = array[0];

    for (let i = 1; i < array.length; i++) {
        if (array[i] > max) {
            max = array[i];
        }
    }

    return max;
}

// 6. Minimum - Tìm số nhỏ nhất
function findMin(array) {
    let min = array[0];

    for (let i = 1; i < array.length; i++) {
        if (array[i] < min) {
            min = array[i];
        }
    }

    return min;
}

// 7. Range - Tính khoảng biến thiên
function findRange(array) {
    return findMax(array) - findMin(array);
}

// 8. Interquartile Range - Khoảng tứ phân vị
function findInterquartileRange(array) {
    if (array.length === 1) {
        return 0;
    }

    let sorted = [...array].sort((a, b) => a - b);
    let middle = Math.floor(sorted.length / 2);

    let lowerHalf = sorted.slice(0, middle);
    let upperHalf;

    if (sorted.length % 2 === 0) {
        upperHalf = sorted.slice(middle);
    } else {
        upperHalf = sorted.slice(middle + 1);
    }

    let q1 = findMedian(lowerHalf);
    let q3 = findMedian(upperHalf);

    return q3 - q1;
}

// 9. Variance - Tính phương sai mẫu
function findVariance(array) {
    if (array.length < 2) {
        return NaN;
    }

    let mean = findMean(array);
    let sum = 0;

    for (let i = 0; i < array.length; i++) {
        sum += Math.pow(array[i] - mean, 2);
    }

    return sum / (array.length - 1);
}

// 10. Standard Deviation - Tính độ lệch chuẩn mẫu
function findStandardDeviation(array) {
    return Math.sqrt(findVariance(array));
}

// 11. Skewness - Độ lệch phân phối mẫu
function findSkewness(array) {
    let n = array.length;
    let mean = findMean(array);
    let stdDev = findStandardDeviation(array);
    let sum = 0;

    if (n < 3 || stdDev === 0) {
        return NaN;
    }

    for (let i = 0; i < n; i++) {
        sum += Math.pow((array[i] - mean) / stdDev, 3);
    }

    return (n / ((n - 1) * (n - 2))) * sum;
}

// 12. Kurtosis - Độ nhọn mẫu
function findKurtosis(array) {
    let n = array.length;
    let mean = findMean(array);
    let stdDev = findStandardDeviation(array);
    let sum = 0;

    if (n < 4 || stdDev === 0) {
        return NaN;
    }

    for (let i = 0; i < n; i++) {
        sum += Math.pow((array[i] - mean) / stdDev, 4);
    }

    let part1 = (n * (n + 1)) /
        ((n - 1) * (n - 2) * (n - 3));

    let part2 = (3 * Math.pow(n - 1, 2)) /
        ((n - 2) * (n - 3));

    return part1 * sum - part2;
}