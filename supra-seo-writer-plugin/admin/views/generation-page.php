<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}
?>
<div class="wrap">
    <h1>SupraSEO Writer: Semantic AI Content Engine</h1>
    <p>Enter a focus keyword and click Generate. E-E-A-T optimized article with full structured data will be created.</p>

    <?php
    if ( isset( $_POST['supra_seo_generate'] ) && check_admin_referer( 'supra_seo_generate_action', 'supra_seo_nonce' ) ) {
        echo '<div class="notice notice-success is-dismissible"><p>Starting generation process...</p></div>';
        if (class_exists('Supra_SEO_API')) {
            Supra_SEO_API::process_generation($_POST);
        }
    }
    ?>

    <form method="post" action="">
        <?php wp_nonce_field( 'supra_seo_generate_action', 'supra_seo_nonce' ); ?>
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

        <p class="description">API Keys and other preferences are managed in the <a href="?page=supra_seo_writer_settings">Settings tab</a>.</p>

        <p class="submit">
            <input type="submit" name="supra_seo_generate" id="submit" class="button button-primary" value="Generate Article">
        </p>
    </form>
</div>