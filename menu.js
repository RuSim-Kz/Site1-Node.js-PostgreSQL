function initMenu () {

// Main hover menu
var catWrap  = $('#menu .catecory_wrap');
    
    catWrap.hover(
    	function(){
    		$('body').after('<div class="bg_menu"> </div>');
    	},
    	function(){
    		$('.bg_menu').remove();
    	}
    );

// SEARCH 
var search_btn = $('#menu .search span'),
    serch_box  = $('#menu .search .wraper_serach'),
    search_fa  = $('#menu .search span .fa');

	search_btn.on("click", function(){
		serch_box.toggleClass('on');
		search_fa.toggleClass("fa-search");
		search_fa.toggleClass("fa-times");
		$("input[name='filter_name']").focus();
	});


// FIXED MENU

var top  = $('#menu').offset().top,
    menu = $('#menu');

$(window).scroll(function() {

	if($(window).scrollTop() > top){
        $('#gap').show();
		menu.css({'position': 'fixed', 'top' : '0', 'margin-top' : '0'});
	} else{
        $('#gap').hide();
		$('#menu').removeAttr('style'); 
	}

});


};