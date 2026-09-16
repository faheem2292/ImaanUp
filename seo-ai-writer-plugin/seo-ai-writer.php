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
                <tr>
                    <th scope="row"><label for="claude_api_key">Anthropic (Claude) API Key</label></th>
                    <td>
                        <input name="claude_api_key" type="password" id="claude_api_key" value="" class="regular-text" required />
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="together_api_key">Together.ai API Key</label></th>
                    <td>
                        <input name="together_api_key" type="password" id="together_api_key" value="" class="regular-text" />
                        <p class="description">Optional, for image generation.</p>
                    </td>
                </tr>
            </table>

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
    $claude_api_key = sanitize_text_field($post_data['claude_api_key']);

    if (empty($claude_api_key) || empty($focus_keyword)) {
        echo '<div class="notice notice-error is-dismissible"><p>API Key and Focus Keyword are required.</p></div>';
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

    $response = wp_remote_post('https://api.anthropic.com/v1/messages', array(
        'headers' => array(
            'x-api-key' => $claude_api_key,
            'anthropic-version' => '2023-06-01',
            'content-type' => 'application/json'
        ),
        'body' => wp_json_encode(array(
            'model' => 'claude-3-haiku-20240307',
            'max_tokens' => 4000,
            'messages' => array(
                array(
                    'role' => 'user',
                    'content' => $prompt
                )
            )
        )),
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

    $generated_text = $data['content'][0]['text'] ?? '';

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
    $together_api_key = sanitize_text_field($post_data['together_api_key']);

    $image_id = null;
    if (!empty($together_api_key)) {
        $image_id = seo_ai_writer_generate_image($focus_keyword, $together_api_key);
    }

    seo_ai_writer_create_post($final_title, $final_content, $meta_desc, $image_id, $post_data);
}

function seo_ai_writer_generate_image($keyword, $api_key) {
    $prompt = "A high quality, professional blog post cover image about $keyword, realistic, photorealistic, 4k";

    $response = wp_remote_post('https://api.together.xyz/v1/images/generations', array(
        'headers' => array(
            'Authorization' => 'Bearer ' . $api_key,
            'Content-Type' => 'application/json'
        ),
        'body' => wp_json_encode(array(
            'model' => 'stabilityai/stable-diffusion-xl-base-1.0',
            'prompt' => $prompt,
            'n' => 1,
            'steps' => 20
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
