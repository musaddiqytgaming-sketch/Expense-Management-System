const calculateAutoSavings = require("../engines/savingsEngine");
const { getCurrentMonthStart } = require("../utils/finance");
const getSmartFinance = async (req, res) => {
    try {

        const { income, expenses } = req.body;

        const result = calculateAutoSavings({ income, expenses });

        return res.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.log("SMART FINANCE ERROR:", error);
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

module.exports = { getSmartFinance };