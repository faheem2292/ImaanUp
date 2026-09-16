<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class Supra_SEO_API {

    public static function process_generation( $post_data ) {
        $focus_keyword = sanitize_text_field($post_data['focus_keyword']);
        $article_title = sanitize_text_field($post_data['article_title']);
        $secondary_keywords = sanitize_text_field($post_data['secondary_keywords']);
        $target_audience = sanitize_text_field($post_data['target_audience']);
        $content_type = sanitize_text_field($post_data['content_type']);

        $deepseek_api_key = get_option('supra_seo_deepseek_api_key');
        $deepseek_endpoint = get_option('supra_seo_deepseek_endpoint', 'https://api.deepseek.com/v1/chat/completions');
        $deepseek_reasoning = get_option('supra_seo_deepseek_reasoning');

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

        $together_api_key = get_option('supra_seo_together_api_key');
        $together_auto_image = get_option('supra_seo_together_auto_image');
        $together_model = get_option('supra_seo_together_model', 'stabilityai/stable-diffusion-xl-base-1.0');

        $image_id = null;
        if (!empty($together_api_key) && $together_auto_image) {
            $image_id = self::generate_image($focus_keyword, $together_api_key, $together_model);
        }

        self::create_post($final_title, $final_content, $meta_desc, $image_id, $post_data);
    }

    private static function generate_image($keyword, $api_key, $model) {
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
            return null;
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

    private static function create_post($title, $content, $meta_desc, $image_id, $post_data) {
        $focus_keyword = sanitize_text_field($post_data['focus_keyword']);

        // Build E-E-A-T Person Schema
        $author_name = get_option('supra_seo_author_name');
        $author_role = get_option('supra_seo_author_role');
        $author_url = get_option('supra_seo_author_url');
        $author_linkedin = get_option('supra_seo_author_linkedin');
        $author_twitter = get_option('supra_seo_author_twitter');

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
            $content .= "\n\n<!-- SupraSEO Writer Schema -->\n<script type=\"application/ld+json\">\n" . $schema_json . "\n</script>";
        }

        // Create post array
        $post_args = array(
            'post_title'    => wp_strip_all_tags($title),
            'post_content'  => $content,
            'post_status'   => 'draft',
            'post_author'   => get_current_user_id(),
            'post_type'     => 'post',
        );

        $post_id = wp_insert_post($post_args);

        if (is_wp_error($post_id) || $post_id == 0) {
            echo '<div class="notice notice-error is-dismissible"><p>Failed to create WordPress post.</p></div>';
            return;
        }

        if ($image_id) {
            set_post_thumbnail($post_id, $image_id);
        }

        // SEO Meta
        update_post_meta($post_id, 'rank_math_title', $title);
        update_post_meta($post_id, 'rank_math_description', $meta_desc);
        update_post_meta($post_id, 'rank_math_focus_keyword', $focus_keyword);

        update_post_meta($post_id, '_yoast_wpseo_title', $title);
        update_post_meta($post_id, '_yoast_wpseo_metadesc', $meta_desc);
        update_post_meta($post_id, '_yoast_wpseo_focuskw', $focus_keyword);

        $edit_link = get_edit_post_link($post_id, '');
        echo '<div class="notice notice-success is-dismissible"><p>Article generated successfully! <a href="' . esc_url($edit_link) . '">Edit Post</a></p></div>';
    }
}