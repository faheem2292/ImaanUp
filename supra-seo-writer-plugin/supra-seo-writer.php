<?php
/**
 * Plugin Name: SupraSEO Writer
 * Plugin URI:  https://example.com/supra-seo-writer
 * Description: An AI-powered WordPress plugin to automatically generate E-E-A-T optimized articles using DeepSeek and Together AI.
 * Version:     2.0.0
 * Author:      AI Assistant
 * License:     GPL-2.0+
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly
}

// Define plugin constants
define( 'SUPRA_SEO_WRITER_PATH', plugin_dir_path( __FILE__ ) );
define( 'SUPRA_SEO_WRITER_URL', plugin_dir_url( __FILE__ ) );

// Include necessary files
require_once SUPRA_SEO_WRITER_PATH . 'includes/class-supra-settings.php';
require_once SUPRA_SEO_WRITER_PATH . 'includes/class-supra-api.php';

// Initialize the plugin
function supra_seo_writer_init() {
    new Supra_SEO_Settings();
}
add_action( 'plugins_loaded', 'supra_seo_writer_init' );

// Add the admin menu
function supra_seo_writer_add_admin_menu() {
    add_menu_page(
        'SupraSEO Writer',
        'SupraSEO Writer',
        'manage_options',
        'supra_seo_writer_generate',
        'supra_seo_writer_generate_page',
        'dashicons-edit',
        20
    );
    add_submenu_page(
        'supra_seo_writer_generate',
        'Generate Article',
        'Generate Article',
        'manage_options',
        'supra_seo_writer_generate',
        'supra_seo_writer_generate_page'
    );
    add_submenu_page(
        'supra_seo_writer_generate',
        'Settings',
        'Settings',
        'manage_options',
        'supra_seo_writer_settings',
        'supra_seo_writer_settings_page'
    );
}
add_action( 'admin_menu', 'supra_seo_writer_add_admin_menu' );

// Display functions that load the view files
function supra_seo_writer_generate_page() {
    require_once SUPRA_SEO_WRITER_PATH . 'admin/views/generation-page.php';
}

function supra_seo_writer_settings_page() {
    require_once SUPRA_SEO_WRITER_PATH . 'admin/views/settings-page.php';
}
