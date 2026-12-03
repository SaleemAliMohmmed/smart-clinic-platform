<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <!-- Fonts (Cairo Google Font) -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@200;300;400;500;600;700;800;900;1000&display=swap" rel="stylesheet">
        <style>
            * {
                font-family: 'Cairo', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            body, input, button, select, textarea {
                font-family: 'Cairo', sans-serif !important;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
                text-rendering: optimizeLegibility;
            }
            h1, h2, h3, h4, h5, h6 {
                font-family: 'Cairo', sans-serif !important;
                font-weight: 700;
            }
        </style>

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead

        <!-- Dynamic Clinic Theme Colors -->
        @if(isset($clinic))
        <style>
            :root {
                --primary-color: {{ $clinic->primary_color }};
                --primary-rgb: {{ $clinic->primary_rgb }};
                --secondary-color: {{ $clinic->secondary_color }};
                --secondary-rgb: {{ $clinic->secondary_rgb }};
            }
        </style>
        @else
        <style>
            :root {
                --primary-color: #3b82f6;
                --primary-rgb: 59, 130, 246;
                --secondary-color: #1d4ed8;
                --secondary-rgb: 29, 78, 216;
            }
        </style>
        @endif
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
