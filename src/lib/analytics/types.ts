export type AnalyticsEvent =
  | 'generate_lead'
  | 'view_item'
  | 'view_item_list'
  | 'search'
  | 'contact_us'
  | 'article_view'
  | 'promo_whatsapp_click'
  | 'catalog_pdf_downloaded'
  | 'rfq_form_started'
  | 'whatsapp_modal_outcome';

export interface AnalyticsPayload {
  generate_lead: {
    currency?: string;
    value?: number;
    item_id?: string;
    item_name?: string;
    lead_channel?: 'whatsapp' | 'rfq_form' | 'pdf_magnet';
    lead_source:
      | 'whatsapp_button'
      | 'contact_form'
      | 'product_cta'
      | 'article_cta'
      | 'rfq_form'
      | 'promo_cta'
      | 'navbar_desktop'
      | 'navbar_mobile'
      | 'rfq_cart_drawer'
      | 'hero_cta'
      | string;
    promo_phase?: string;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_term?: string;
    utm_content?: string;
  };
  view_item: {
    currency?: string;
    value?: number;
    items: Array<{
      item_id: string;
      item_name: string;
      item_category?: string;
      price?: number;
    }>;
  };
  view_item_list: {
    item_list_id?: string;
    item_list_name?: string;
    items: Array<{
      item_id: string;
      item_name: string;
    }>;
  };
  search: {
    search_term: string;
  };
  contact_us: {
    method: 'whatsapp' | 'email' | 'phone';
  };
  article_view: {
    article_title: string;
    article_category: string;
  };
  promo_whatsapp_click: {
    product_name?: string;
    product_model?: string;
    catalog_id?: string;
    catalog_name?: string;
    promo_phase: string;
    placement: string;
    wa_url: string;
  };
  catalog_pdf_downloaded: {
    pdf_type: string;
    placement: string;
  };
  rfq_form_started: {
    has_cart_items: boolean;
    source_article?: string;
  };
  whatsapp_modal_outcome: {
    action: 'submitted' | 'skipped' | 'closed';
    wa_source: string;
    is_business_hours?: boolean;
  };
}
