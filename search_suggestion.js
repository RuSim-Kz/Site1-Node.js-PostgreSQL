/*
 * Версия: 1.1.1
 * Дата: 2024-12-19
 * Изменения: Исправлена обрезка карточек товаров на мобильных устройствах
 * SV: 20241219
 */
$(window).load(function () {

    // Предотвращаем прокрутку страницы при скролле в выпадающем списке
    $(document).on('scroll', '.ui-autocomplete', function(e) {
        e.stopPropagation();
        e.preventDefault();
    });

    $(document).on('mousewheel DOMMouseScroll', '.ui-autocomplete', function(e) {
        e.stopPropagation();
        e.preventDefault();
    });

    // Предотвращаем прокрутку страницы при скролле на элементах меню
    $(document).on('scroll', '.ui-menu-item', function(e) {
        e.stopPropagation();
        e.preventDefault();
    });

    $(document).on('mousewheel DOMMouseScroll', '.ui-menu-item', function(e) {
        e.stopPropagation();
        e.preventDefault();
    });

    // Предотвращаем прокрутку страницы при клике и перетаскивании в выпадающем списке
    $(document).on('mousedown touchstart', '.ui-autocomplete', function(e) {
        e.stopPropagation();
    });

    $(document).on('click', '.ui-autocomplete', function(e) {
        e.stopPropagation();
    });

    // Предотвращаем прокрутку страницы при взаимодействии с элементами меню
    $(document).on('mousedown touchstart', '.ui-menu-item', function(e) {
        e.stopPropagation();
    });

    $(document).on('click', '.ui-menu-item', function(e) {
        e.stopPropagation();
    });

    // Дополнительные обработчики для мобильных устройств
    $(document).on('touchmove', '.ui-autocomplete', function(e) {
        e.stopPropagation();
    });

    $(document).on('touchmove', '.ui-menu-item', function(e) {
        e.stopPropagation();
    });

    // Предотвращаем прокрутку страницы при скролле в выпадающем списке на мобильных
    $(document).on('scroll', function(e) {
        if ($('.ui-autocomplete').is(':visible') && window.innerWidth <= 768) {
            var $target = $(e.target);
            if (!$target.closest('.ui-autocomplete').length) {
                e.preventDefault();
                e.stopPropagation();
            }
        }
    });

    // Обработчик для клика вне выпадающего списка
    $(document).on('click', function(e) {
        if (!$(e.target).closest('.ui-autocomplete').length && !$(e.target).closest('input[name="filter_name"]').length) {
            $('body').removeClass('ui-autocomplete-open');
        }
    });

    // Обработчик для потери фокуса с поля поиска
    $(document).on('blur', 'input[name="filter_name"]', function() {
        setTimeout(function() {
            if (!$('.ui-autocomplete').is(':visible')) {
                $('body').removeClass('ui-autocomplete-open');
            }
        }, 100);
    });

    // Обработчик для изменения размера окна
    $(window).on('resize', function() {
        if (window.innerWidth <= 768) {
            var $input = $('input[name="filter_name"]:focus');
            var $dropdown = $('.ui-autocomplete:visible');
            
            if ($input.length && $dropdown.length) {
                var inputOffset = $input.offset();
                var inputHeight = $input.outerHeight();
                
                $dropdown.css({
                    'position': 'absolute',
                    'top': inputOffset.top + inputHeight + 'px',
                    'left': inputOffset.left + 'px',
                    'width': $input.outerWidth() + 'px',
                    'max-width': $input.outerWidth() + 'px'
                });
            }
        }
    });

    var c1='';
    if ($('#search').length) {
        c1 = 'search';
    } else {
        if ($('#mobile-search').length) {
            c1 = 'mobile-search';
        }
    }
    if (c1!='') {
        $('#' + c1 + ' .search-select').on('change', function() {
            $('#' + c1 + ' input[name="filter_name"]').autocomplete("search");
        });

        $('#' + c1 + ' input[name="filter_name"]').autocomplete({
            minLength: 1,
            open: function(event, ui) {
                // Добавляем класс к body для предотвращения прокрутки страницы
                $('body').addClass('ui-autocomplete-open');
                
                // На мобильных устройствах позиционируем выпадающий список правильно
                if (window.innerWidth <= 768) {
                    var $input = $(this);
                    var $dropdown = $('.ui-autocomplete');
                    var inputOffset = $input.offset();
                    var inputHeight = $input.outerHeight();
                    var inputWidth = $input.outerWidth();
                    
                    $dropdown.css({
                        'position': 'absolute',
                        'top': inputOffset.top + inputHeight + 'px',
                        'left': inputOffset.left + 'px',
                        'width': inputWidth + 'px',
                        'max-width': inputWidth + 'px',
                        'max-height': '180px',
                        'overflow-y': 'auto'
                    });
                    
                    // Добавляем класс к body для предотвращения прокрутки страницы
                    $('body').addClass('ui-autocomplete-open');
                }
            },
            close: function(event, ui) {
                // Убираем класс с body для восстановления прокрутки страницы
                $('body').removeClass('ui-autocomplete-open');
            },
            search: function( event, ui ) {
                let word_length =  $('#' + c1 + ' input[name="filter_name"]').length;
                let timeout = setTimeout(function () {
                    if (word_length >= 1) {
                        return true;
                    } else if (word_length === 0 || word_length < 3) {
                        return false;
                    }
                }, 600);

                $('#' + c1 + ' input[name="filter_name"]').on('input', function() {
                    clearTimeout(timeout);
                });
            },
            source: function (request, response) {
                $.ajax({
                    url: 'index.php?route=product/search_json',
                    dataType: 'json',
                    data: {
                        keyword: request.term,
                        type: $('#' + c1 + ' select[name="type"]').val()
                    },
                    success: function (json) {
                        // Проверяем, что json не null и является массивом
                        if (!json || !Array.isArray(json)) {
                            response([]);
                            return;
                        }

                        var first_category = true;
                        var first_product = true;
                        var first_record = true;
                        var first_recipe = true;
                        var first_search = true;

                        var results = [];
                        var autocompleteResults = [];
                        var historyResults = [];
                        var productResults = [];
                        var contentResults = [];

                        // Используем $.map для преобразования данных
                        var results = $.map(json, function (item) {
                            var header = '';
                            var isEmpty = false;

                            if (item.span) {
                                autocompleteResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    product_id: item.product_id,
                                    header: header,
                                    isEmpty: false,  // Устанавливаем isEmpty в false для history_id
                                    span: item.span
                                });
                            } else if (item.history_id) {
                                // Если результат содержит history_id
                                if (first_search) {
                                    header = '<span class="header">Искали ранее</span>';
                                    first_search = false;
                                }

                                historyResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    product_id: item.product_id,
                                    header: header,
                                    isEmpty: false,  // Устанавливаем isEmpty в false для history_id
                                    history_id: item.history_id
                                });

                            } else {
                                if (item.product_id && first_product) {
                                    header = '<span class="header">Товары</span>';
                                    first_product = false;
                                } else if ((item.category_id || item.record_id || item.recipe_id) && first_category) {
                                    header = '<span class="header">Контент</span>';
                                    first_category = false;
                                }

                                if (item.product_id) {
                                    // Товары
                                    productResults.push({
                                        label: item.name,
                                        price: item.price,
                                        special: item.special,
                                        saving: item.saving,
                                        value: item.href,
                                        img: item.thumb,
                                        stock: item.stock,
                                        category: item.category,
                                        category_id: item.category_id,
                                        product_id: item.product_id,
                                        header: header,
                                        isEmpty: false
                                    });
                                } else {
                                    // Контент (статьи, рецепты, категории)
                                    contentResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    saving: item.saving,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    category_id: item.category_id,
                                    product_id: item.product_id,
                                    header: header,
                                    isEmpty: false
                                });
                                }
                            }
                        });

                        // Объединяем результаты: сначала пилюли, затем товары, потом контент, потом история
                        results = autocompleteResults.concat(productResults);
                        results = results.concat(contentResults);
                        results = results.concat(historyResults);

                        // Если нет результатов, добавляем сообщение "Вы ничего не нашли"
                        if (productResults.length === 0 && contentResults.length === 0) {
                            results.push({
                                label: 'Вы ничего не нашли',
                                value: '',
                                isEmpty: true
                            });
                        }

                        response(results);
                    }
                });
            },
            select: function (event, ui) {
                if (ui.item.isEmpty) {
                    return false;
                } else {
                    // Получаем элемент input, в который нужно дополнять текст
                    var inputField = $('#' + c1 + ' input[name="filter_name"]');

                    if (ui.item.span) {
                        // Добавляем label в конец текущего значения input
                        var currentValue = inputField.val();
                        inputField.val(currentValue + ' ' + ui.item.label);

                        // Инициализируем поиск через 100 мсек с обновленным значением
                        setTimeout(function() {
                            inputField.autocomplete("search", inputField.val());
                        }, 100);
                    } else if (ui.item.history_id) {

                        // Проверяем, не кликнут ли элемент с классом remove-search
                        if ($(event.target).closest('.remove-search').length) {
                            return false; // Прерываем обработку, если был клик по remove-search
                        }

                        inputField.val(ui.item.label);
                        // Инициализируем поиск через 100 мсек с обновленным значением
                        setTimeout(function() {
                            inputField.autocomplete("search", inputField.val());
                        }, 100);
                    } else {
                        // Перенаправляем по ссылке
                        location.href = ui.item.value;
                    }

                    return false;
                }
            },
            open: function () {
                $(".ui-autocomplete").css("width", "99%");

                $(this).removeClass("ui-corner-all").addClass("ui-corner-top");
                $(this).autocomplete("widget")
                    .appendTo("#" + c1)
                    .css("position", "static");
            },
            close: function () {
                $(this).removeClass("ui-corner-top").addClass("ui-corner-all");
            },
            focus: function(event, ui) {
                // Предотвращает закрытие списка при фокусе на элемент
                event.preventDefault();
            }
        }).data("autocomplete")._renderItem = function (ul, item) {
            ul.addClass('search_ajax_class');

            if (item.isEmpty) {

                var noResultsMessage = $("<li class='ui-menu-item'></li>")
                    .append('<div class="search-json"><div class="search-json__no-results search-json__no-results__header">Вы ничего не нашли</div>' +
                        '<div class="search-json__no-results search-json__no-results__text">Если вам требуется помощь с выбором или поиском товара нажмите ' +
                        '<button id="search-json__no-results__button" type="button" class="CallMeTicketButton btn btn-success" href="#">Помогите найти</button>' +
                        ' Либо позвоните нам по телефону' + '</div></div>');

                var scriptContent = `
                                const tmDiv = document.querySelector('.tm');
                                const telDiv = document.querySelector('.hidden-phone');
                                const noresultsDivs = document.querySelector('.search-json__no-results__text');
                                if (tmDiv && noresultsDivs) {
                                    const dataText = telDiv.getAttribute('data-Text2');
                                    let hrefTel = dataText.replace(/[^\\d+]/g, ''); // Удаляем все символы, кроме цифр и +

                                    if (hrefTel.startsWith('8')) {
                                        hrefTel = '+7' + hrefTel.slice(1);
                                    }
                                    const dataShort = dataText.slice(0, 8) + '-X-';                   
                                    noresultsDivs.insertAdjacentHTML('afterend', '<div class="xks">' + '<a href="tel:' + hrefTel + '" class="hidden-phone zphonenn search-json__tel-link" style="font-size: 18px; color: #333" data-text2="' + dataText + '">' + dataShort + '<span class="show-phone">показать телефон</span></a>' + tmDiv.innerHTML + '</div>');
                                }      
                            `;

                var script = document.createElement('script');
                script.type = 'text/javascript';
                script.text = scriptContent;

                return noResultsMessage.appendTo(ul), ul.append(script);
            } else {
                if (item.span) {
                    // обработка подсказок
                    return $('<li class="ui-menu-item-autocomplete"></li>')
                        .data("item.autocomplete", item)
                        .append(item.header + '<a href="#" class="product-list-autocomplete"><span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="16" height="16"><path fill="#777777" d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"></path></svg>' + item.label + '</span> </a>')
                        .appendTo(ul);
                }
                else if (item.history_id) {
                    // обработка истории поиска
                    return $('<li></li>')
                        .data("item.autocomplete", item)
                        .append(item.header + '<a class=""> <div data-history="' + item.history_id + '" class="product-list-history">' +
                            '<div class="name">' + item.label + '</div><span class="remove-search"></span></div></a>')
                        .appendTo(ul);
                } else {
                    var product_img = item.img ? '<img src="' + item.img + '">' : '';
                    var product_price = '';
                    var stock_status = item.stock ? '<span class="stock-' + item.stock['color'] + '">' + item.stock['stock'] + '</span>' : '';
                    if (item.special) {
                        product_price = '<div class="price"><div class="ui-flex-inline"><span class="price-old">' + item.price + '</span><span class="price-saving">' + item.saving + '%</span></div><div class="ui-flex-inline"><span class="price-new">' + item.special + '</span>' + stock_status + '</div></div>';
                    } else if (item.price) {
                        product_price = '<div class="price"><div class="ui-flex-inline"><span class="price-new">' + item.price + '</span>' + stock_status + '</div></div>';
                    }
                    var category = item.category_id ? ' ui-category-link' : '';
                    var category_name = item.category_id ? ' ui-category-name' : '';

                    var html = item.header;
                    html += '<a href="' + item.value + '" class="product-lista' + category + '"><div class="image">' + product_img + '</div>';
                    html += '<div class="ui-flex"><div class="name' + category_name + '">' + item.label + '</div>' + product_price + '</div>';
                    html += '</a>';

                    return $("<li></li>")
                        .data("item.autocomplete", item)
                        .append(html)
                        .appendTo(ul);
                }
            }
        };

        // Устанавливаем событие фокуса и клика на поле поиска
        $('#' + c1 + ' input[name="filter_name"]').on('focus click', function() {
            let inputField = $(this);
            setTimeout(function() {
                // Получаем текущее значение поля и передаем его в метод autocomplete
                inputField.autocomplete("search", inputField.val());
            }, 100); // Задержка в 300 мс
        });
    }


    var c2 = 'mobile-search';

    if (c2!='') {
        $('#' + c2 + ' .search-select2').on('change', function() {
            $('#' + c2 + ' input[name="filter_name"]').autocomplete("search");
        });

        var searchInput = $('#' + c2 + ' input[name="filter_name"]');
        
        // Добавляем обработчики для закрытия выпадающего списка
        $(document).on('click', function(e) {
            if (!$(e.target).closest('#' + c2).length) {
                $('#search-dropdown-container').hide();
            }
        });
        
        searchInput.on('blur', function() {
            setTimeout(function() {
                $('#search-dropdown-container').hide();
            }, 200);
        });
        
        // Обработчик для скрытия клавиатуры на мобильных
        $(window).on('resize', function() {
            setTimeout(function() {
                $('#search-dropdown-container').hide();
            }, 100);
        });
        
        // Добавляем обработчик для любого изменения текста
        searchInput.on('input focus', function() {
            setTimeout(positionDropdown, 10);
        });
        
        // Принудительное позиционирование через MutationObserver
        var observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach(function(node) {
                        if (node.classList && node.classList.contains('ui-autocomplete')) {
                            // Немедленное позиционирование без setTimeout
                            var inputOffset = searchInput.offset();
                            var inputHeight = searchInput.outerHeight();
                            $(node).css({
                                'position': 'fixed',
                                'top': (inputOffset.top + inputHeight + 5) + 'px',
                                'left': inputOffset.left + 'px',
                                'width': searchInput.outerWidth() + 'px',
                                'z-index': '999999'
                            });
                            
                            // Дополнительная проверка через 1мс
                            setTimeout(function() {
                                if ($(node).is(':visible')) {
                                    var inputOffset = searchInput.offset();
                                    var inputHeight = searchInput.outerHeight();
                                    $(node).css({
                                        'position': 'fixed',
                                        'top': (inputOffset.top + inputHeight + 5) + 'px',
                                        'left': inputOffset.left + 'px',
                                        'width': searchInput.outerWidth() + 'px',
                                        'z-index': '999999'
                                    });
                                }
                            }, 1);
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        // Создаем контейнер для выпадающего списка прямо после поля поиска
        var searchInput = $('#' + c2 + ' input[name="filter_name"]');
        
        searchInput.autocomplete({
            minLength: 1,
            open: function(event, ui) {
                // Убираем стили с autocomplete
                $('.ui-autocomplete').css({
                    'position': 'static',
                    'width': '100%',
                    'margin': '0',
                    'padding': '0',
                    'background': 'transparent',
                    'border': 'none',
                    'box-shadow': 'none'
                });
            },
            response: function(event, ui) {
                // Обработка ответа
            },
            close: function(event, ui) {
                // Обработка закрытия
            },
            search: function( event, ui ) {
                // Проверяем длину поискового запроса
                var searchTerm = event.target.value.trim();
                if (searchTerm.length < 1) {
                        return false;
                    }
                return true;
            },
            source: function (request, response) {
                // Очищаем поисковый запрос от лишних пробелов
                var cleanKeyword = request.term.trim();
                if (cleanKeyword.length < 1) {
                    response([]);
                    return;
                }
                
                $.ajax({
                    url: 'index.php?route=product/search_json&_=' + Date.now(),
                    dataType: 'json',
                    data: {
                        keyword: cleanKeyword,
                        type: $('#' + c2 + ' select[name="type"]').val()
                    },
                    error: function(xhr, status, error) {
                        console.log('Search AJAX error:', status, error);
                        response([]);
                    },
                    success: function (json) {
                        // Проверяем, что json не null и является массивом
                        if (!json || !Array.isArray(json)) {
                            console.log('Search error: Invalid JSON response', json);
                            response([]);
                            return;
                        }
                        


                        var first_category = true;
                        var first_product = true;
                        var first_search = true;

                        var results = [];
                        var autocompleteResults = [];
                        var historyResults = [];
                        var productResults = [];
                        var contentResults = [];

                        // Используем $.map для обработки данных
                        var results = $.map(json, function (item) {
                            var header = '';
                            var isEmpty = false;

                            if (item.span) {
                                autocompleteResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    product_id: item.product_id,
                                    header: header,
                                    isEmpty: false,  // Устанавливаем isEmpty в false для history_id
                                    span: item.span
                                });
                            } else if (item.history_id) {
                                if (first_search) {
                                    header = '<span class="header">Искали ранее</span>';
                                    first_search = false;
                                }

                                historyResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    product_id: item.product_id,
                                    header: header,
                                    isEmpty: false,  // Устанавливаем isEmpty в false для history_id
                                    history_id: item.history_id
                                });

                            } else {
                                if (item.product_id && first_product) {
                                    header = '<span class="header">Товары</span>';
                                    first_product = false;
                                } else if ((item.category_id || item.record_id || item.recipe_id) && first_category) {
                                    header = '<span class="header">Контент</span>';
                                    first_category = false;
                                }

                                if (item.product_id) {
                                    // Товары
                                    productResults.push({
                                        label: item.name,
                                        price: item.price,
                                        special: item.special,
                                        saving: item.saving,
                                        value: item.href,
                                        img: item.thumb,
                                        stock: item.stock,
                                        category: item.category,
                                        category_id: item.category_id,
                                        product_id: item.product_id,
                                        header: (window.innerWidth > 768 ? header : ''),
                                        isEmpty: false
                                    });
                                } else {
                                    // Контент (статьи, рецепты, категории)
                                    contentResults.push({
                                    label: item.name,
                                    price: item.price,
                                    special: item.special,
                                    saving: item.saving,
                                    value: item.href,
                                    img: item.thumb,
                                    stock: item.stock,
                                    category: item.category,
                                    category_id: item.category_id,
                                    product_id: item.product_id,
                                    header: (window.innerWidth > 768 ? header : ''),
                                    isEmpty: false
                                });
                                }
                            }
                        });

                        // Для мобильной версии создаем один элемент для всех пилюль
                        var pillsElement = null;
                        if (autocompleteResults.length > 0) {
                            pillsElement = {
                                label: '',
                                value: '',
                                isEmpty: false,
                                isPills: true,
                                pills: autocompleteResults
                            };
                        }
                        
                        // Для мобильной версии создаем отдельные элементы для заголовков
                        var headerProducts = null;
                        var headerContent = null;
                        
                        if (productResults.length > 0) {
                            headerProducts = {
                                label: 'Товары',
                                value: '',
                                isEmpty: false,
                                isHeader: true
                            };
                        }
                        
                        if (contentResults.length > 0) {
                            headerContent = {
                                label: 'Контент',
                                value: '',
                                isEmpty: false,
                                isHeader: true
                            };
                        }
                        
                        // Объединяем результаты: сначала пилюли, затем заголовок товаров, товары, заголовок контента, контент, история
                        if (pillsElement) {
                            results = [pillsElement];
                        } else {
                            results = [];
                        }
                        
                        if (headerProducts) {
                            results.push(headerProducts);
                        }
                        results = results.concat(productResults);
                        
                        if (headerContent) {
                            results.push(headerContent);
                        }
                        results = results.concat(contentResults);
                        results = results.concat(historyResults);

                        // Если нет результатов, добавляем сообщение "Вы ничего не нашли"
                        if (productResults.length === 0 && contentResults.length === 0) {
                            results.push({
                                label: 'Вы ничего не нашли',
                                value: '',
                                isEmpty: true
                            });
                        }

                        response(results);
                    }
                });
            },
            select: function (event, ui) {
                if (ui.item.isEmpty) {
                    return false;
                } else {
                    // Получаем элемент input, в который нужно дополнять текст
                    var inputField = $('#' + c2 + ' input[name="filter_name"]');

                    if (ui.item.isPills) {
                        // Обработка клика по пилюле в группе
                        var clickedPill = $(event.target).closest('.product-list-autocomplete');
                        if (clickedPill.length) {
                            var pillText = clickedPill.find('span').text();
                            var currentValue = inputField.val();
                            inputField.val(currentValue + ' ' + pillText);
                            
                            // Инициализируем поиск через 100 мсек с обновленным значением
                            setTimeout(function() {
                                inputField.autocomplete("search", inputField.val());
                            }, 100);
                            return false;
                        }
                    } else if (ui.item.span) {
                        // Добавляем label в конец текущего значения input
                        var currentValue = inputField.val();
                        inputField.val(currentValue + ' ' + ui.item.label);

                        // Инициализируем поиск через 100 мсек с обновленным значением
                        setTimeout(function() {
                            inputField.autocomplete("search", inputField.val());
                        }, 100);
                    } else if (ui.item.history_id) {

                        // Проверяем, не кликнут ли элемент с классом remove-search
                        if ($(event.target).closest('.remove-search').length) {
                            return false; // Прерываем обработку, если был клик по remove-search
                        }

                        inputField.val(ui.item.label);
                        // Инициализируем поиск через 100 мсек с обновленным значением
                        setTimeout(function() {
                            inputField.autocomplete("search", inputField.val());
                        }, 100);
                    } else {
                        // Перенаправляем по ссылке
                        location.href = ui.item.value;
                    }

                    return false;
                }
            },
            open: function () {
                $(".ui-autocomplete").css("width", "99%");
                $(this).removeClass("ui-corner-all").addClass("ui-corner-top");
                $(this).autocomplete("widget")
                    .appendTo("#" + c2)
                    .css("position", "static");
            },
            close: function () {
                $(this).removeClass("ui-corner-top").addClass("ui-corner-all");
            },
            focus: function (event, ui) {
                // Предотвращает закрытие списка при фокусе на элемент
                event.preventDefault();
            }
        }).data("autocomplete")._renderItem = function (ul, item) {
            ul.addClass('search_ajax_class');

            if (item.isEmpty) {
                var noResultsMessage = $("<li class='ui-menu-item'></li>")
                    .data("item.autocomplete", item)
                    .append('<div class="search-json"><div class="search-json__no-results search-json__no-results__header">Вы ничего не нашли</div>' +
                        '<div class="search-json__no-results search-json__no-results__text">Если вам требуется помощь с ' +
                        'выбором или поиском товара, нажмите <button id="search-json__no-results__button" type="button" ' +
                        'class="btn btn-success CallMeTicketButton1">Помогите найти</button>' +
                        ' Либо позвоните нам по телефону' + '</div></div>');

                var scriptContent = `
                                const tmDiv = document.querySelector('.tm');
                                const telDiv = document.querySelector('.hidden-phone');
                                const noresultsDivs = document.querySelector('.search-json__no-results__text');
                                if (tmDiv && noresultsDivs) {
    const dataText = telDiv.getAttribute('data-Text2');
    let hrefTel = dataText.replace(/[^\\d+]/g, ''); // Change const to let here

    // Удаляем все символы, кроме цифр и +

    if (hrefTel.startsWith('8')) {
        hrefTel = '+7' + hrefTel.slice(1); // This line reassigns hrefTel, which is now allowed with let
    }

    const dataShort = dataText.slice(0, 8) + '-X-';
    noresultsDivs.insertAdjacentHTML('afterend', '<div class="xks">' + '<a id="callLink" href="tel:' + hrefTel + '" class="hidden-phone zphonenn search-json__tel-link" style="font-size: 18px; color: #333" data-text2="' + dataText + '">' + dataShort + '<span class="show-phone">показать телефон</span></a>' + tmDiv.innerHTML + '</div>');

    document.getElementById('callLink').addEventListener('click', function(e) {
        e.preventDefault();
        // Останавливаем стандартное поведение ссылки
        window.location.href = 'tel:' + hrefTel;
    });
}

                            `;

                var script = document.createElement('script');
                script.type = 'text/javascript';
                script.text = scriptContent;

                return noResultsMessage.appendTo(ul), ul.append(script);
            } else {
                if (item.isHeader) {
                    // обработка заголовка для мобильной версии
                    return $('<li class="ui-menu-item-header"></li>')
                        .data("item.autocomplete", item)
                        .append('<span class="header">' + item.label + '</span>')
                        .appendTo(ul);
                } else if (item.isPills) {
                    // обработка группы пилюль для мобильной версии
                    var pillsHtml = '';
                    for (var i = 0; i < item.pills.length; i++) {
                        var pill = item.pills[i];
                        pillsHtml += '<a href="#" class="product-list-autocomplete"><span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="16" height="16"><path fill="#777777" d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"></path></svg>' + pill.label + '</span> </a>';
                    }
                    return $('<li class="ui-menu-item-pills"></li>')
                        .data("item.autocomplete", item)
                        .append(pillsHtml)
                        .appendTo(ul);
                } else if (item.span) {
                    // обработка подсказок (как в десктопной версии)
                    return $('<li class="ui-menu-item-autocomplete"></li>')
                        .data("item.autocomplete", item)
                        .append('<a href="#" class="product-list-autocomplete"><span><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="16" height="16"><path fill="#777777" d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"></path></svg>' + item.label + '</span> </a>')
                        .appendTo(ul);
                }
                else if (item.history_id) {
                    // обработка истории поиска
                    return $('<li></li>')
                        .data("item.autocomplete", item)
                        .append(item.header + '<a class=""> <div data-history="' + item.history_id + '" class="product-list-history">' +
                            '<div class="name">' + item.label + '</div><span class="remove-search"></span></div></a>')
                        .appendTo(ul);
                } else {
                    var product_img = item.img ? '<img src="' + item.img + '">' : '';
                    var product_price = '';
                    var stock_status = item.stock ? '<span class="stock-' + item.stock['color'] + '">' + item.stock['stock'] + '</span>' : '';
                    if (item.special) {
                        product_price = '<div class="price"><div class="ui-flex-inline"><span class="price-old">' + item.price + '</span><span class="price-saving">' + item.saving + '%</span></div><div class="ui-flex-inline"><span class="price-new">' + item.special + '</span>' + stock_status + '</div></div>';
                    } else if (item.price) {
                        product_price = '<div class="price"><div class="ui-flex-inline"><span class="price-new">' + item.price + '</span>' + stock_status + '</div></div>';
                    }
                    var category = item.category_id ? ' ui-category-link' : '';
                    var category_name = item.category_id ? ' ui-category-name' : '';

                    var html = item.header;
                    html += '<a href="' + item.value + '" class="product-lista' + category + '"><div class="image">' + product_img + '</div>';
                    html += '<div class="ui-flex"><div class="name' + category_name + '">' + item.label + '</div>' + product_price + '</div>';
                    html += '</a>';

                    return $("<li></li>")
                        .data("item.autocomplete", item)
                        .append(html)
                        .appendTo(ul);
                }
            }
        };
    }

    // УПРОЩЕННОЕ ПРИМЕНЕНИЕ СТИЛЕЙ ДЛЯ МОБИЛЬНЫХ (КАК В ДЕСКТОПНОЙ ВЕРСИИ)
    $(document).on('DOMNodeInserted', '.ui-autocomplete', function() {
        if (window.innerWidth <= 768) {
            setTimeout(function() {
                var $autocomplete = $('.ui-autocomplete');
                var $menuItems = $autocomplete.find('.ui-menu-item');
                
                console.log('Применяем упрощенные стили для мобильных устройств');
                console.log('Найдено элементов меню:', $menuItems.length);
                
                // Принудительно показываем autocomplete
                $autocomplete.show();
                $autocomplete.css('display', 'block !important');
                
                // Простые стили для выпадающего списка (как в десктопной версии)
                var searchInput = $('input[name="filter_name"]');
                var inputOffset = searchInput.offset();
                var inputWidth = searchInput.outerWidth();
                
                $autocomplete.css({
                    'max-height': '400px',
                    'height': 'auto',
                    'overflow-y': 'auto',
                    'overflow-x': 'hidden',
                    'position': 'fixed',
                    'width': inputWidth + 'px',
                    'left': inputOffset.left + 'px',
                    'top': (inputOffset.top + searchInput.outerHeight() + 5) + 'px',
                    'z-index': '999999',
                    'background': '#fff',
                    'border': '1px solid #ddd',
                    'box-shadow': '0 4px 8px rgba(0,0,0,0.1)',
                    'border-radius': '5px',
                    '-webkit-overflow-scrolling': 'touch',
                    'overscroll-behavior': 'contain'
                });
                
                // Простые стили для элементов меню (как в десктопной версии)
                $menuItems.each(function(index) {
                    var $item = $(this);
                    var $productLista = $item.find('.product-lista');
                    var $image = $item.find('.image img');
                    var $name = $item.find('.name');
                    var $price = $item.find('.price');
                    
                    console.log('Обрабатываем элемент', index + 1);
                    
                    // Стили для элемента меню
                    $item.css({
                        'height': 'auto',
                        'min-height': '80px',
                        'max-height': 'none',
                        'padding': '12px',
                        'box-sizing': 'border-box',
                        'overflow': 'visible',
                        'display': 'flex',
                        'align-items': 'center',
                        'border-bottom': '1px solid #f0f0f0',
                        'background': '#fff'
                    });
                    
                    // Стили для контейнера продукта
                    $productLista.css({
                        'height': 'auto',
                        'min-height': '80px',
                        'max-height': 'none',
                        'overflow': 'visible',
                        'display': 'flex',
                        'align-items': 'center',
                        'width': '100%'
                    });
                    
                    // Стили для изображения
                    $image.css({
                        'height': '60px',
                        'width': '60px',
                        'object-fit': 'cover',
                        'flex-shrink': '0',
                        'display': 'block'
                    });
                    
                    // Стили для названия
                    $name.css({
                        'font-size': '14px',
                        'line-height': '1.3',
                        'max-height': 'none',
                        'overflow': 'visible',
                        'margin': '0',
                        'padding': '0',
                        'display': 'block',
                        'word-wrap': 'break-word'
                    });
                    
                    // Стили для цены
                    $price.css({
                        'font-size': '12px',
                        'line-height': '1.3',
                        'margin': '0',
                        'padding': '0',
                        'display': 'block'
                    });
                });
                
                console.log('Упрощенные стили применены');
            }, 100);
        }
    });
});

// Обработчик клика на элемент удаления
$(document).on('click', '.remove-search', function(e) {
    var $this = $(this);
    var $listItem = $this.closest('li'); // Получаем родительский элемент li
    var historyId = $listItem.find('.product-list-history').data('history'); // Извлекаем history_id из атрибута data-history
    console.log(historyId);


    if (historyId) {
        // Выполняем AJAX-запрос для удаления истории
        $.ajax({
            url: 'index.php?route=product/product/remove_history', // Указываем маршрут контроллера
            type: 'post',
            data: {
                history_id: historyId
            },
            success: function(response) {
                $listItem.fadeOut(300, function() {
                    $listItem.remove(); // Удаляем элемент из DOM после анимации
                });
            },
            error: function() {
                console.log('Ошибка запроса на сервер');
            }
        });
    }
});