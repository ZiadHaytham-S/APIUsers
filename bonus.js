
const majorityElement = function(nums) {
    let count = 0;
    let majority = null;

    for (let num of nums) {
        if (count === 0) {
            majority = num;
        }
        count += (num === majority) ? 1 : -1;
    }

    console.log(majority) ;
};
majorityElement([1,1,2,2,2,3,2,4,2])