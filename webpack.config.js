const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin');
const mf = require('@angular-architects/module-federation/webpack');
const path = require('path');
const share = mf.share;

const sharedMappings = new mf.SharedMappings();
sharedMappings.register(path.join(__dirname, 'tsconfig.base.json'), [
    /* mapped paths to share */
]);

module.exports = {
    output: {
        uniqueName: 'kingprobate',
        publicPath: 'auto',
    },
    devServer: {
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Headers':
                'X-Requested-With, content-type, Authorization',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },
    },
    optimization: {
        runtimeChunk: false,
    },
    resolve: {
        alias: {
            ...sharedMappings.getAliases(),
        },
    },
    experiments: {
        outputModule: true,
    },
    plugins: [
        new ModuleFederationPlugin({
            library: { type: 'module' },

            remotes: {},
            shared: share({
                '@angular/core': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/common': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/common/http': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/router': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/core': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/datepicker': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/forms': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                'ngx-toastr': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/chips': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/dialog': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/form-field': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/input': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/icon': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                '@angular/material/autocomplete': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },

                '@angular/material/select': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',

                },
                '@angular/material/menu': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                'ngx-doc-viewer': {
                    singleton: true,
                    strictVersion: false,
                    requiredVersion: 'auto',
                },
                ...sharedMappings.getDescriptors(),
            }),
        }),
        sharedMappings.getPlugin(),
    ],
};