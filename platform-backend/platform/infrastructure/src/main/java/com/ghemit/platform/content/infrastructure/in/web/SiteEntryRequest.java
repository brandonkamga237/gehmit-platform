package com.ghemit.platform.content.infrastructure.in.web;

/** Nouvelle valeur d'un champ du site (texte, ou adresse d'une image de la médiathèque). */
public record SiteEntryRequest(String key, String value) {
}
