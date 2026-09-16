<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}
?>
<div class="wrap">
    <h1>SupraSEO Writer Settings</h1>

    <form method="post" action="options.php">
        <?php settings_fields('supra_seo_writer_settings'); ?>

        <h2>1. API Configuration</h2>
        <table class="form-table">
            <tr valign="top">
                <th scope="row">DEEPSEEK API KEY *</th>
                <td>
                    <input type="password" name="supra_seo_deepseek_api_key" value="<?php echo esc_attr(get_option('supra_seo_deepseek_api_key')); ?>" class="regular-text" />
                    <p class="description">Get your key from platform.deepseek.com</p>
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">API ENDPOINT URL</th>
                <td>
                    <input type="text" name="supra_seo_deepseek_endpoint" value="<?php echo esc_attr(get_option('supra_seo_deepseek_endpoint', 'https://api.deepseek.com/v1/chat/completions')); ?>" class="regular-text" />
                    <p class="description">Change only if using a custom proxy. Default: DeepSeek direct.</p>
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">ENABLE REASONING MODEL</th>
                <td>
                    <input type="checkbox" name="supra_seo_deepseek_reasoning" value="1" <?php checked(1, get_option('supra_seo_deepseek_reasoning'), true); ?> />
                    <p class="description">Uses DeepSeek's thinking mode (slower, more output tokens, higher cost) for better expertise/depth performance.</p>
                </td>
            </tr>
        </table>

        <h2>2. AI Image Generation</h2>
        <p>Every article gets AI-generated images automatically created via Together AI from the focus keyword.</p>
        <table class="form-table">
            <tr valign="top">
                <th scope="row">TOGETHER AI API KEY</th>
                <td>
                    <input type="password" name="supra_seo_together_api_key" value="<?php echo esc_attr(get_option('supra_seo_together_api_key')); ?>" class="regular-text" placeholder="tok_XXXXXXXXXXXXXXXX" />
                    <p class="description">Get your key from the Key column at api.together.ai.</p>
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">IMAGE MODEL</th>
                <td>
                    <select name="supra_seo_together_model">
                        <option value="stabilityai/stable-diffusion-xl-base-1.0" <?php selected(get_option('supra_seo_together_model'), 'stabilityai/stable-diffusion-xl-base-1.0'); ?>>SDXL 1.0</option>
                        <option value="black-forest-labs/FLUX.1-schnell-Free" <?php selected(get_option('supra_seo_together_model'), 'black-forest-labs/FLUX.1-schnell-Free'); ?>>FLUX.1 Schnell</option>
                    </select>
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">AUTO GENERATE IMAGES</th>
                <td>
                    <input type="checkbox" name="supra_seo_together_auto_image" value="1" <?php checked(1, get_option('supra_seo_together_auto_image', 1), true); ?> />
                    <p class="description">Automatically generate featured images for every new article.</p>
                </td>
            </tr>
        </table>

        <h2>3. Author Profile (E-E-A-T CRITICAL)</h2>
        <p>Google's quality raters evaluate Person schema to verify real human expertise. Fill in real credentials.</p>
        <table class="form-table">
            <tr valign="top">
                <th scope="row">FULL NAME</th>
                <td>
                    <input type="text" name="supra_seo_author_name" value="<?php echo esc_attr(get_option('supra_seo_author_name')); ?>" class="regular-text" placeholder="e.g. Sarah Mitchell" />
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">JOB TITLE / ROLE</th>
                <td>
                    <input type="text" name="supra_seo_author_role" value="<?php echo esc_attr(get_option('supra_seo_author_role')); ?>" class="regular-text" placeholder="e.g. Senior SEO Strategist" />
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">AUTHOR PROFILE URL</th>
                <td>
                    <input type="url" name="supra_seo_author_url" value="<?php echo esc_attr(get_option('supra_seo_author_url')); ?>" class="regular-text" placeholder="https://yoursite.com/author/sarah/" />
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">LINKEDIN PROFILE</th>
                <td>
                    <input type="url" name="supra_seo_author_linkedin" value="<?php echo esc_attr(get_option('supra_seo_author_linkedin')); ?>" class="regular-text" />
                </td>
            </tr>
            <tr valign="top">
                <th scope="row">TWITTER / X PROFILE</th>
                <td>
                    <input type="url" name="supra_seo_author_twitter" value="<?php echo esc_attr(get_option('supra_seo_author_twitter')); ?>" class="regular-text" />
                </td>
            </tr>
        </table>

        <h2>4. Default OG Image</h2>
        <table class="form-table">
            <tr valign="top">
                <th scope="row">OPEN GRAPH IMAGE URL</th>
                <td>
                    <input type="url" name="supra_seo_default_og_image" value="<?php echo esc_attr(get_option('supra_seo_default_og_image')); ?>" class="regular-text" />
                    <p class="description">1200x630px recommended. Used as fallback when no featured image is set.</p>
                </td>
            </tr>
        </table>

        <?php submit_button('💾 Save Settings', 'primary', 'submit', true, array('style' => 'background-color: #ff6600; border-color: #ff6600; color: white;')); ?>
    </form>
</div>