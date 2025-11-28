module.exports = function (options, webpack) {
    return {
        ...options,
        infrastructureLogging: {
            level: 'error', // Only show webpack errors
        },
        stats: {
            preset: 'errors-only', // Only show errors in webpack output
            colors: true,
        },
    };
};

