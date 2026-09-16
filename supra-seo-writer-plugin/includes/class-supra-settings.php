<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class Supra_SEO_Settings {

    public function __construct() {
        add_action( 'admin_init', array( $this, 'register_settings' ) );
    }

    public function register_settings() {
        // DeepSeek Settings
        register_setting('supra_seo_writer_settings', 'supra_seo_deepseek_api_key');
        register_setting('supra_seo_writer_settings', 'supra_seo_deepseek_endpoint');
        register_setting('supra_seo_writer_settings', 'supra_seo_deepseek_reasoning');

        // Together AI Settings
        register_setting('supra_seo_writer_settings', 'supra_seo_together_api_key');
        register_setting('supra_seo_writer_settings', 'supra_seo_together_model');
        register_setting('supra_seo_writer_settings', 'supra_seo_together_auto_image');

        // Author / E-E-A-T Settings
        register_setting('supra_seo_writer_settings', 'supra_seo_author_name');
        register_setting('supra_seo_writer_settings', 'supra_seo_author_role');
        register_setting('supra_seo_writer_settings', 'supra_seo_author_url');
        register_setting('supra_seo_writer_settings', 'supra_seo_author_linkedin');
        register_setting('supra_seo_writer_settings', 'supra_seo_author_twitter');

        // Misc Settings
        register_setting('supra_seo_writer_settings', 'supra_seo_default_og_image');
    }
}
