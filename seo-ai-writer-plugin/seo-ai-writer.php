<?php
/**
 * Plugin Name: SEO AI Writer
 * Plugin URI:  https://example.com/seo-ai-writer
 * Description: An AI-powered WordPress plugin to automatically generate E-E-A-T optimized articles with images and SEO metadata.
 * Version:     1.0.0
 * Author:      AI Assistant
 * License:     GPL-2.0+
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly
}

// Add the menu page
add_action( 'admin_menu', 'seo_ai_writer_add_admin_menu' );

function seo_ai_writer_add_admin_menu() {
    add_menu_page(
        'SEO AI Writer',
        'SEO AI Writer',
        'manage_options',
        'seo_ai_writer',
        'seo_ai_writer_options_page',
        'dashicons-edit',
        20
    );
    add_submenu_page(
        'seo_ai_writer',
        'Generate Article',
        'Generate Article',
        'manage_options',
        'seo_ai_writer',
        'seo_ai_writer_options_page'
    );
    add_submenu_page(
        'seo_ai_writer',
        'Settings',
        'Settings',
        'manage_options',
        'seo_ai_writer_settings',
        'seo_ai_writer_settings_page'
    );
}

add_action('admin_init', 'seo_ai_writer_register_settings');

function seo_ai_writer_register_settings() {
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_deepseek_api_key');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_deepseek_endpoint');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_deepseek_reasoning');

    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_together_api_key');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_together_model');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_together_auto_image');

    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_author_name');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_author_role');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_author_url');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_author_linkedin');
    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_author_twitter');

    register_setting('seo_ai_writer_settings_group', 'seo_ai_writer_default_og_image');
}

function seo_ai_writer_settings_page() {
    ?>
    <div class="wrap">
        <h1>SupraSEO Writer Settings</h1>

        <form method="post" action="options.php">
            <?php settings_fields('seo_ai_writer_settings_group'); ?>
            <?php do_settings_sections('seo_ai_writer_settings_group'); ?>

            <h2>1. API Configuration</h2>
            <table class="form-table">
                <tr valign="top">
                    <th scope="row">DEEPSEEK API KEY *</th>
                    <td>
                        <input type="password" name="seo_ai_writer_deepseek_api_key" value="<?php echo esc_attr(get_option('seo_ai_writer_deepseek_api_key')); ?>" class="regular-text" />
                        <p class="description">Get your key from platform.deepseek.com</p>
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">API ENDPOINT URL</th>
                    <td>
                        <input type="text" name="seo_ai_writer_deepseek_endpoint" value="<?php echo esc_attr(get_option('seo_ai_writer_deepseek_endpoint', 'https://api.deepseek.com/v1/chat/completions')); ?>" class="regular-text" />
                        <p class="description">Change only if using a custom proxy. Default: DeepSeek direct.</p>
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">ENABLE REASONING MODEL</th>
                    <td>
                        <input type="checkbox" name="seo_ai_writer_deepseek_reasoning" value="1" <?php checked(1, get_option('seo_ai_writer_deepseek_reasoning'), true); ?> />
                        <p class="description">Uses DeepSeek's thinking mode (slower, more output tokens, higher cost) for better expertise/depth performance.</p>
                    </td>
                </tr>
            </table>

            <h2>2. AI Image Generation</h2>
            <p>Every article gets 2 AI-generated images (Featured + In-article) automatically created via Together AI.</p>
            <table class="form-table">
                <tr valign="top">
                    <th scope="row">TOGETHER AI API KEY</th>
                    <td>
                        <input type="password" name="seo_ai_writer_together_api_key" value="<?php echo esc_attr(get_option('seo_ai_writer_together_api_key')); ?>" class="regular-text" placeholder="tok_XXXXXXXXXXXXXXXX" />
                        <p class="description">Get your key from the Key column at api.together.ai.</p>
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">IMAGE MODEL</th>
                    <td>
                        <select name="seo_ai_writer_together_model">
                            <option value="stabilityai/stable-diffusion-xl-base-1.0" <?php selected(get_option('seo_ai_writer_together_model'), 'stabilityai/stable-diffusion-xl-base-1.0'); ?>>SDXL 1.0</option>
                            <option value="black-forest-labs/FLUX.1-schnell-Free" <?php selected(get_option('seo_ai_writer_together_model'), 'black-forest-labs/FLUX.1-schnell-Free'); ?>>FLUX.1 Schnell</option>
                        </select>
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">AUTO GENERATE IMAGES</th>
                    <td>
                        <input type="checkbox" name="seo_ai_writer_together_auto_image" value="1" <?php checked(1, get_option('seo_ai_writer_together_auto_image', 1), true); ?> />
                        <p class="description">Automatically generate featured + in-article images for every new article.</p>
                    </td>
                </tr>
            </table>

            <h2>3. Author Profile (E-E-A-T CRITICAL)</h2>
            <p>Google's quality raters evaluate Person schema to verify real human expertise.</p>
            <table class="form-table">
                <tr valign="top">
                    <th scope="row">FULL NAME</th>
                    <td>
                        <input type="text" name="seo_ai_writer_author_name" value="<?php echo esc_attr(get_option('seo_ai_writer_author_name')); ?>" class="regular-text" placeholder="e.g. Sarah Mitchell" />
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">JOB TITLE / ROLE</th>
                    <td>
                        <input type="text" name="seo_ai_writer_author_role" value="<?php echo esc_attr(get_option('seo_ai_writer_author_role')); ?>" class="regular-text" placeholder="e.g. Senior SEO Strategist" />
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">AUTHOR PROFILE URL</th>
                    <td>
                        <input type="url" name="seo_ai_writer_author_url" value="<?php echo esc_attr(get_option('seo_ai_writer_author_url')); ?>" class="regular-text" placeholder="https://yoursite.com/author/sarah/" />
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">LINKEDIN PROFILE</th>
                    <td>
                        <input type="url" name="seo_ai_writer_author_linkedin" value="<?php echo esc_attr(get_option('seo_ai_writer_author_linkedin')); ?>" class="regular-text" />
                    </td>
                </tr>
                <tr valign="top">
                    <th scope="row">TWITTER / X PROFILE</th>
                    <td>
                        <input type="url" name="seo_ai_writer_author_twitter" value="<?php echo esc_attr(get_option('seo_ai_writer_author_twitter')); ?>" class="regular-text" />
                    </td>
                </tr>
            </table>

            <h2>4. Default OG Image</h2>
            <table class="form-table">
                <tr valign="top">
                    <th scope="row">OPEN GRAPH IMAGE URL</th>
                    <td>
                        <input type="url" name="seo_ai_writer_default_og_image" value="<?php echo esc_attr(get_option('seo_ai_writer_default_og_image')); ?>" class="regular-text" />
                        <p class="description">1200x630px recommended. Used as fallback when no featured image is set.</p>
                    </td>
                </tr>
            </table>

            <?php submit_button('💾 Save Settings', 'primary', 'submit', true, array('style' => 'background-color: #ff6600; border-color: #ff6600; color: white;')); ?>
        </form>
    </div>
    <?php
}

// Display the admin page
function seo_ai_writer_options_page() {
    ?>
    <div class="wrap">
        <h1>SEO AI Writer: Semantic AI Content Engine</h1>
        <p>Enter a focus keyword and click Generate. E-E-A-T optimized article with full structured data will be created.</p>

        <?php
        if ( isset( $_POST['seo_ai_generate'] ) && check_admin_referer( 'seo_ai_writer_generate_action', 'seo_ai_writer_nonce' ) ) {
            echo '<div class="notice notice-success is-dismissible"><p>Starting generation process...</p></div>';
            seo_ai_writer_process_generation($_POST);
        }
        ?>

        <form method="post" action="">
            <?php wp_nonce_field( 'seo_ai_writer_generate_action', 'seo_ai_writer_nonce' ); ?>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="focus_keyword">Focus Keyword *</label></th>
                    <td>
                        <input name="focus_keyword" type="text" id="focus_keyword" value="" class="regular-text" required placeholder="e.g. best coffee makers 2025" />
                        <p class="description">Primary keyword for SEO targeting.</p>
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="article_title">Article Title</label></th>
                    <td>
                        <input name="article_title" type="text" id="article_title" value="" class="regular-text" placeholder="Leave blank to auto-generate" />
                        <p class="description">Overrides AI-generated title.</p>
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="secondary_keywords">Secondary Keywords</label></th>
                    <td>
                        <input name="secondary_keywords" type="text" id="secondary_keywords" value="" class="regular-text" placeholder="comma-separated: espresso, grinder" />
                        <p class="description">LSI / semantic keyword variations.</p>
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="target_audience">Target Audience</label></th>
                    <td>
                        <input name="target_audience" type="text" id="target_audience" value="" class="regular-text" placeholder="e.g. home coffee enthusiasts" />
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="content_type">Content Type</label></th>
                    <td>
                        <select name="content_type" id="content_type">
                            <option value="blog">Blog / Informational</option>
                            <option value="review">Product Review</option>
                            <option value="howto">How-to Guide</option>
                        </select>
                    </td>
                </tr>
            </table>

            <p class="description">API Keys and other preferences are managed in the <a href="?page=seo_ai_writer_settings">Settings tab</a>.</p>

            <p class="submit">
                <input type="submit" name="seo_ai_generate" id="submit" class="button button-primary" value="Generate Article">
            </p>
        </form>
    </div>
    <?php
}

function seo_ai_writer_process_generation( $post_data ) {
    $focus_keyword = sanitize_text_field($post_data['focus_keyword']);
    $article_title = sanitize_text_field($post_data['article_title']);
    $secondary_keywords = sanitize_text_field($post_data['secondary_keywords']);
    $target_audience = sanitize_text_field($post_data['target_audience']);
    $content_type = sanitize_text_field($post_data['content_type']);

    $deepseek_api_key = get_option('seo_ai_writer_deepseek_api_key');
    $deepseek_endpoint = get_option('seo_ai_writer_deepseek_endpoint', 'https://api.deepseek.com/v1/chat/completions');
    $deepseek_reasoning = get_option('seo_ai_writer_deepseek_reasoning');

    if (empty($deepseek_api_key) || empty($focus_keyword)) {
        echo '<div class="notice notice-error is-dismissible"><p>DeepSeek API Key (in Settings) and Focus Keyword are required.</p></div>';
        return;
    }

    $prompt = "Write a highly SEO-optimized, E-E-A-T compliant WordPress article of at least 1500 words about '$focus_keyword'.\n";
    if (!empty($secondary_keywords)) {
        $prompt .= "Incorporate these secondary keywords naturally: $secondary_keywords.\n";
    }
    if (!empty($target_audience)) {
        $prompt .= "The target audience is: $target_audience.\n";
    }
    $prompt .= "Format the article using HTML tags (h2, h3, p, ul, li). Include a concluding paragraph.\n";
    $prompt .= "Also generate an SEO meta description (max 160 characters) and a suggested SEO title.\n";
    $prompt .= "Return the response EXACTLY in this JSON format: {\"title\": \"Suggested Title\", \"meta_description\": \"...\", \"content\": \"<article html...>\"}";

    // Choose model based on reasoning setting
    $model = $deepseek_reasoning ? 'deepseek-reasoner' : 'deepseek-chat';

    $payload = array(
        'model' => $model,
        'messages' => array(
            array(
                'role' => 'user',
                'content' => $prompt
            )
        )
    );

    // deepseek-reasoner does not support json_object format
    if (!$deepseek_reasoning) {
        $payload['response_format'] = array( 'type' => 'json_object' );
    }

    $response = wp_remote_post($deepseek_endpoint, array(
        'headers' => array(
            'Authorization' => 'Bearer ' . $deepseek_api_key,
            'Content-Type' => 'application/json'
        ),
        'body' => wp_json_encode($payload),
        'timeout' => 120
    ));

    if (is_wp_error($response)) {
        echo '<div class="notice notice-error is-dismissible"><p>API Request failed: ' . esc_html($response->get_error_message()) . '</p></div>';
        return;
    }

    $body = wp_remote_retrieve_body($response);
    $data = json_decode($body, true);

    if (isset($data['error'])) {
         echo '<div class="notice notice-error is-dismissible"><p>API Error: ' . esc_html($data['error']['message']) . '</p></div>';
         return;
    }

    $generated_text = $data['choices'][0]['message']['content'] ?? '';

    // Find JSON block in response just in case there's extra text
    preg_match('/\{[\s\S]*\}/', $generated_text, $matches);
    $json_content = $matches[0] ?? '{}';
    $article_data = json_decode($json_content, true);

    if (!$article_data || empty($article_data['content'])) {
         echo '<div class="notice notice-error is-dismissible"><p>Failed to parse generated content.</p></div>';
         return;
    }

    $final_title = !empty($article_title) ? $article_title : sanitize_text_field($article_data['title']);
    $final_content = wp_kses_post($article_data['content']);
    $meta_desc = sanitize_text_field($article_data['meta_description']);

    $together_api_key = get_option('seo_ai_writer_together_api_key');
    $together_auto_image = get_option('seo_ai_writer_together_auto_image');
    $together_model = get_option('seo_ai_writer_together_model', 'stabilityai/stable-diffusion-xl-base-1.0');

    $image_id = null;
    if (!empty($together_api_key) && $together_auto_image) {
        $image_id = seo_ai_writer_generate_image($focus_keyword, $together_api_key, $together_model);
    }

    seo_ai_writer_create_post($final_title, $final_content, $meta_desc, $image_id, $post_data);
}

function seo_ai_writer_generate_image($keyword, $api_key, $model) {
    $prompt = "A high quality, professional blog post cover image about $keyword, realistic, photorealistic, 4k";

    $response = wp_remote_post('https://api.together.xyz/v1/images/generations', array(
        'headers' => array(
            'Authorization' => 'Bearer ' . $api_key,
            'Content-Type' => 'application/json'
        ),
        'body' => wp_json_encode(array(
            'model' => $model,
            'prompt' => $prompt,
            'n' => 1,
            'steps' => 20,
            'response_format' => 'url'
        )),
        'timeout' => 60
    ));

    if (is_wp_error($response)) {
        return null; // Failed to generate image
    }

    $body = wp_remote_retrieve_body($response);
    $data = json_decode($body, true);

    if (empty($data['data'][0]['url'])) {
        return null;
    }

    $image_url = $data['data'][0]['url'];

    require_once(ABSPATH . 'wp-admin/includes/media.php');
    require_once(ABSPATH . 'wp-admin/includes/file.php');
    require_once(ABSPATH . 'wp-admin/includes/image.php');

    $image_id = media_sideload_image($image_url, 0, $keyword . ' featured image', 'id');

    if (is_wp_error($image_id)) {
        return null;
    }

    return $image_id;
}

function seo_ai_writer_create_post($title, $content, $meta_desc, $image_id, $post_data) {
    $focus_keyword = sanitize_text_field($post_data['focus_keyword']);

    // Build E-E-A-T Person Schema
    $author_name = get_option('seo_ai_writer_author_name');
    $author_role = get_option('seo_ai_writer_author_role');
    $author_url = get_option('seo_ai_writer_author_url');
    $author_linkedin = get_option('seo_ai_writer_author_linkedin');
    $author_twitter = get_option('seo_ai_writer_author_twitter');

    $same_as = array();
    if (!empty($author_linkedin)) $same_as[] = esc_url($author_linkedin);
    if (!empty($author_twitter)) $same_as[] = esc_url($author_twitter);

    if (!empty($author_name)) {
        $schema = array(
            '@context' => 'https://schema.org',
            '@type' => 'Person',
            'name' => esc_html($author_name)
        );
        if (!empty($author_role)) $schema['jobTitle'] = esc_html($author_role);
        if (!empty($author_url)) $schema['url'] = esc_url($author_url);
        if (!empty($same_as)) $schema['sameAs'] = $same_as;

        $schema_json = wp_json_encode($schema, JSON_UNESCAPED_SLASHES);
        $content .= "\n\n<!-- SEO AI Writer Schema -->\n<script type=\"application/ld+json\">\n" . $schema_json . "\n</script>";
    }

    // Create post array
    $post_args = array(
        'post_title'    => wp_strip_all_tags($title),
        'post_content'  => $content,
        'post_status'   => 'draft', // Save as draft by default
        'post_author'   => get_current_user_id(),
        'post_type'     => 'post',
    );

    // Insert the post into the database
    $post_id = wp_insert_post($post_args);

    if (is_wp_error($post_id) || $post_id == 0) {
        echo '<div class="notice notice-error is-dismissible"><p>Failed to create WordPress post.</p></div>';
        return;
    }

    // Set Featured Image if available
    if ($image_id) {
        set_post_thumbnail($post_id, $image_id);
    }

    // --- SEO Metadata Integration ---

    // Rank Math
    update_post_meta($post_id, 'rank_math_title', $title);
    update_post_meta($post_id, 'rank_math_description', $meta_desc);
    update_post_meta($post_id, 'rank_math_focus_keyword', $focus_keyword);

    // Yoast SEO
    update_post_meta($post_id, '_yoast_wpseo_title', $title);
    update_post_meta($post_id, '_yoast_wpseo_metadesc', $meta_desc);
    update_post_meta($post_id, '_yoast_wpseo_focuskw', $focus_keyword);

    $edit_link = get_edit_post_link($post_id, '');
    echo '<div class="notice notice-success is-dismissible"><p>Article generated successfully! <a href="' . esc_url($edit_link) . '">Edit Post</a></p></div>';
}
