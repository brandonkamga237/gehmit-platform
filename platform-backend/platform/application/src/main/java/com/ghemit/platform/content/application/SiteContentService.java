package com.ghemit.platform.content.application;

import com.ghemit.platform.content.application.port.in.ManageSiteContentUseCase;
import com.ghemit.platform.content.application.port.in.SiteContentQuery;
import com.ghemit.platform.content.domain.ContentItem;
import com.ghemit.platform.content.domain.ContentItemRepository;
import com.ghemit.platform.content.domain.ContentType;
import com.ghemit.platform.content.domain.Payload;
import com.ghemit.platform.content.domain.SiteContent;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;

/** Édition des textes et images du site, une entrée à la fois (deux administrateurs ne s'écrasent pas). */
public class SiteContentService implements SiteContentQuery, ManageSiteContentUseCase {

	private final ContentItemRepository repository;

	public SiteContentService(ContentItemRepository repository) {
		this.repository = repository;
	}

	@Override
	public Map<String, String> entries() {
		return SiteContent.entries(repository.findByTypeAndSlug(ContentType.SETTING, SiteContent.SLUG)
				.map(ContentItem::payload)
				.orElse(Payload.empty()));
	}

	@Override
	@Transactional
	public void put(String key, String value) {
		SiteContent.requireKey(key);
		SiteContent.requireValue(value);
		ContentItem item = repository.findByTypeAndSlug(ContentType.SETTING, SiteContent.SLUG)
				.orElseGet(() -> ContentItem.create(ContentType.SETTING, SiteContent.SLUG, 0, Payload.empty()));
		item.putPayloadEntry(key, value);
		repository.save(item);
	}

	@Override
	@Transactional
	public void reset(String key) {
		SiteContent.requireKey(key);
		repository.findByTypeAndSlug(ContentType.SETTING, SiteContent.SLUG)
				.filter(item -> item.payload().asMap().containsKey(key))
				.ifPresent(item -> {
					item.removePayloadEntry(key);
					repository.save(item);
				});
	}
}
