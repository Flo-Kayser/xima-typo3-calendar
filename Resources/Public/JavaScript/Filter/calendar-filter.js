import{html as C,LitElement as ee,nothing as x}from"lit";var E=(i,r,e={})=>{let t=e[i]?.[String(r)];if(t)return t;let a=[...`${i}:${r}`].reduce((l,n)=>l*31+n.charCodeAt(0)>>>0,0);return`hsl(${Math.round(a*137.508%360)} 68% 46%)`};import{html as p,LitElement as B,nothing as f}from"lit";var L=i=>{if(typeof i=="string")return i;if(!i)return"";if("domNodes"in i)return i.domNodes.map(e=>e.textContent??"").join("").trim();if(!("html"in i))return"";let r=document.createElement("template");return r.innerHTML=i.html,r.content.textContent?.trim()??""},H=i=>{if(!i)return"";let r=i instanceof Date?i:new Date(i);return Number.isNaN(r.getTime())?"":new Intl.DateTimeFormat(void 0,{dateStyle:"short",timeStyle:"short"}).format(r)},S=class i extends B{constructor(){super(...arguments);this.labels=null;this.appointmentSearchUrl="";this.appointments=[];this.searchTerm="";this.activeResultIndex=-1;this.eventBus=window.top;this.searchTimer=null;this.searchRequestId=0;this.searchLoading=!1;this.handleSearchInput=e=>{this.searchTerm=e.target.value,this.activeResultIndex=-1,this.appointments=[],this.scheduleSearch()};this.handleSearchKeydown=e=>{let t=this.getSearchResults();if(e.key==="Escape"){this.clearSearch(),this.requestUpdate();return}if(t.length!==0){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();let a=e.key==="ArrowDown"?1:-1;this.activeResultIndex=(this.activeResultIndex+a+t.length)%t.length,this.requestUpdate();return}e.key==="Enter"&&(e.preventDefault(),this.selectAppointment(t[this.activeResultIndex]??t[0]))}}}static{this.properties={labels:{attribute:!1},appointmentSearchUrl:{attribute:!1}}}static{this.SEARCH_DEBOUNCE_MS=180}disconnectedCallback(){this.searchTimer!==null&&(window.clearTimeout(this.searchTimer),this.searchTimer=null),this.searchRequestId++,super.disconnectedCallback()}createRenderRoot(){return this}render(){let e=this.labels?.search??f,t=this.searchTerm.trim()!=="";return p`
      <div class="tree-toolbar">
        <div class="tree-toolbar__menu">
          <div class="tree-toolbar__search">
            <label
              for="xima-calendar-filter-search"
              class="visually-hidden"
            >
              ${e}
            </label>

            <input
              id="xima-calendar-filter-search"
              type="search"
              class="form-control form-control-sm search-input"
              placeholder=${e}
              autocomplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-controls="xima-calendar-appointment-suggestions"
              aria-expanded=${t}
              .value=${this.searchTerm}
              @input=${this.handleSearchInput}
              @keydown=${this.handleSearchKeydown}
            />

            ${t?this.renderSuggestions():f}
          </div>
        </div>
      </div>
    `}renderSuggestions(){let e=this.getSearchResults();return p`
      <div
        id="xima-calendar-appointment-suggestions"
        class="tree-toolbar__suggestions"
        role="listbox"
      >
        ${this.searchLoading?f:e.length>0?e.map((t,a)=>this.renderSuggestion(t,a)):p`
            <div class="tree-toolbar__suggestions-empty">
              ${this.labels?.searchNoResults??"No appointments found"}
            </div>
          `}
      </div>
    `}getSearchResults(){let e=this.searchTerm.trim().toLocaleLowerCase();return e?this.appointments.filter(t=>L(t.title).toLocaleLowerCase().includes(e)):[]}renderSuggestion(e,t){let a=L(e.title)||"Untitled appointment",s=H(e.start),l=this.isPastAppointment(e);return p`
      <button
        type="button"
        class=${l?"tree-toolbar__suggestion tree-toolbar__suggestion--past":"tree-toolbar__suggestion"}
        role="option"
        aria-selected=${t===this.activeResultIndex}
        @mousedown=${n=>n.preventDefault()}
        @click=${()=>this.selectAppointment(e)}
      >
        <span class="tree-toolbar__suggestion-title">${a}</span>
        ${s?p`<span class="tree-toolbar__suggestion-date">${s}</span>`:f}
      </button>
    `}selectAppointment(e){if(e.id===void 0)return;let t={id:e.id,start:e.start};this.eventBus.dispatchEvent(new CustomEvent("xima-calendar-appointment-search-select",{detail:t})),this.clearSearch(),this.requestUpdate()}clearSearch(){this.searchTimer!==null&&(window.clearTimeout(this.searchTimer),this.searchTimer=null),this.searchTerm="",this.activeResultIndex=-1,this.appointments=[],this.searchLoading=!1,this.searchRequestId++}scheduleSearch(){this.searchTimer!==null&&window.clearTimeout(this.searchTimer);let e=this.searchTerm.trim();if(!e){this.searchLoading=!1,this.requestUpdate();return}let t=++this.searchRequestId;this.searchLoading=!0,this.requestUpdate(),this.searchTimer=window.setTimeout(()=>{this.searchTimer=null,this.loadSearchResults(e,t)},i.SEARCH_DEBOUNCE_MS)}async loadSearchResults(e,t){let a=this.appointmentSearchUrl;if(!a){this.searchLoading=!1,this.requestUpdate();return}let s=new URL(a,document.location.origin);s.searchParams.set("q",e);let l=this.eventBus.ximaCalendarFilterState?.filters;l&&s.searchParams.set("filters",JSON.stringify(l));try{let n=await fetch(s,{credentials:"same-origin"});if(!n.ok)throw new Error("Appointment search failed");let c=await n.json();if(t!==this.searchRequestId)return;this.appointments=Array.isArray(c.results)?c.results:[]}catch(n){t===this.searchRequestId&&(this.appointments=[],console.error("Appointment search failed",n))}finally{t===this.searchRequestId&&(this.searchLoading=!1,this.requestUpdate())}}isPastAppointment(e){let t=e.end??e.start;if(!t)return!1;let a=t instanceof Date?t:new Date(t);return!Number.isNaN(a.getTime())&&a.getTime()<Date.now()}};customElements.define("xima-calendar-filter-toolbar",S);import{html as m,LitElement as Q,nothing as D}from"lit";function F(i,r,e){return e?[...new Set([...i,r])]:i.filter(t=>t!==r)}function K(i,r){let e=[],t=[r];for(;t.length>0;){let a=t.pop();if(a!==void 0)for(let s of i)s.parentUid===a&&(e.push(s.value),t.push(s.value))}return e}function I(i,r,e,t){let a=K(r,e);return t?[...new Set([...i,...a])]:i.filter(s=>!a.includes(s))}function M(i,r,e){return{...i,[r]:e}}var T=class extends Q{constructor(){super(...arguments);this.identifier="";this.treeTitle="";this.actionLabels=null;this.items=[];this.activeItems=[];this.expandedItems={};this.openActionValue=null}static{this.properties={identifier:{attribute:!1},treeTitle:{attribute:!1},actionLabels:{attribute:!1},items:{attribute:!1},activeItems:{attribute:!1},expandedItems:{attribute:!1}}}createRenderRoot(){return this}render(){let e=this.getLanguageLabel("filter.moreActions","More actions"),t=this.getLanguageLabel("filter.selectAllChildren","Select all nested ###name###"),a=this.getLanguageLabel("filter.deselectAllChildren","Deselect all nested ###name###");return m`
      <div class="xima-calendar-filter__tree">
        ${this.renderTreeNodes(null,e,t,a)}
      </div>
    `}renderTreeNodes(e,t,a,s){return this.items.filter(n=>n.parentUid===e).map(n=>{let c=this.items.some(d=>d.parentUid===n.value),o=this.expandedItems[String(n.value)]??!1,q=this.activeItems.includes(n.value);return m`
        <div class="xima-calendar-filter__tree-item">
          <div class="xima-calendar-filter__tree-node">
            <button
              type="button"
              class=${c?"xima-calendar-filter__tree-toggle":"xima-calendar-filter__tree-toggle xima-calendar-filter__tree-toggle--empty"}
              aria-expanded=${o}
              aria-hidden=${!c}
              tabindex=${c?"0":"-1"}
              @click=${()=>this.handleExpansionChange(n.value,!o)}
            >
              <typo3-backend-icon
                identifier=${o?"actions-chevron-down":"actions-chevron-end"}
                size="small"
              ></typo3-backend-icon>
            </button>

            <label class="form-check">
              <input
                class=${n.neutral?"xima-calendar-filter__tree-checkbox xima-calendar-filter__tree-checkbox--neutral":"xima-calendar-filter__tree-checkbox"}
                type="checkbox"
                .checked=${q}
                style=${n.color?`--xima-tree-item-color: ${n.color}`:""}
                @change=${d=>this.handleSelectionChange(n.value,d.target.checked)}
              />

              <span class="form-check-label">
        ${n.label}
      </span>
            </label>

            ${c?m`
                <div class="xima-calendar-filter__tree-actions">
                  <button
                    type="button"
                    class="xima-calendar-filter__tree-actions-toggle"
                    aria-label=${t}
                    aria-haspopup="menu"
                    aria-expanded=${this.openActionValue===n.value}
                    title=${t}
                    @click=${d=>{d.stopPropagation(),this.toggleActionMenu(n.value)}}
                  >
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                  </button>

                  ${this.openActionValue===n.value?m`
                      <div
                        class="xima-calendar-filter__tree-actions-menu"
                        role="menu"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          @click=${d=>{d.stopPropagation(),this.handleDescendantSelection(n.value,!0)}}
                        >${a}</button>
                        <button
                          type="button"
                          role="menuitem"
                          @click=${d=>{d.stopPropagation(),this.handleDescendantSelection(n.value,!1)}}
                        >${s}</button>
                      </div>
                    `:D}
                </div>
              `:D}
          </div>

          ${c&&o?m`
              <div class="xima-calendar-filter__tree-children">
                ${this.renderTreeNodes(n.value,t,a,s)}
              </div>
            `:D}
        </div>
      `})}getLanguageLabel(e,t){let a=e.replace("filter.","");return(this.actionLabels?.[a]??t).replace("###name###",this.treeTitle)}handleSelectionChange(e,t){this.activeItems=F(this.activeItems,e,t),this.dispatchEvent(new CustomEvent("tree-state-change",{detail:{identifier:this.identifier,activeItems:this.activeItems,expandedItems:this.expandedItems},bubbles:!0}))}toggleActionMenu(e){this.openActionValue=this.openActionValue===e?null:e,this.requestUpdate()}handleDescendantSelection(e,t){this.activeItems=I(this.activeItems,this.items,e,t),this.openActionValue=null,this.dispatchEvent(new CustomEvent("tree-state-change",{detail:{identifier:this.identifier,activeItems:this.activeItems,expandedItems:this.expandedItems},bubbles:!0}))}handleExpansionChange(e,t){this.expandedItems=M(this.expandedItems,e,t),this.dispatchEvent(new CustomEvent("tree-state-change",{detail:{identifier:this.identifier,activeItems:this.activeItems,expandedItems:this.expandedItems},bubbles:!0}))}};customElements.define("xima-calendar-filter-tree",T);import{html as h,LitElement as z,nothing as O}from"lit";var w=class extends z{constructor(){super(...arguments);this.identifier="";this.items=[];this.activeItems=[]}static{this.properties={identifier:{attribute:!1},items:{attribute:!1},activeItems:{attribute:!1}}}createRenderRoot(){return this}render(){return h`
      <div class="xima-calendar-filter__checkbox-list ${this.identifier==="statuses"?"xima-calendar-filter__checkbox-list--statuses":""} ${this.hasAppearance()?"xima-calendar-filter__checkbox-list--with-appearance":""}">
          ${this.items.map(e=>h`
          <label class="form-check">
            <input
              class="form-check-input"
              type="checkbox"
              value=${e.value}
              .checked=${this.activeItems.includes(e.value)}
              @change=${t=>this.handleChange(e.value,t.target.checked)}
            />
            <span class="form-check-label xima-calendar-filter__checkbox-label">
              ${e.icon?h`
                    <typo3-backend-icon
                      identifier=${e.icon}
                      size="small"
                    ></typo3-backend-icon>
                  `:O}
              ${e.label}
            </span>
            ${e.marker?h`<span class="xima-calendar-filter__checkbox-appearance xima-calendar-filter__checkbox-appearance--marker">
                  ${e.marker}
                </span>`:e.appearance?h`<span
                  class="xima-calendar-filter__checkbox-appearance ${this.getItemClass(e.appearance)}"
                  aria-hidden="true"
                ></span>`:this.identifier==="statuses"?h`<span
                    class="xima-calendar-filter__checkbox-appearance xima-calendar-filter__checkbox-appearance--empty"
                    aria-hidden="true"
                  ></span>`:O}
          </label>
        `)}
      </div>
    `}handleChange(e,t){this.dispatchEvent(new CustomEvent("checkbox-list-change",{detail:{identifier:this.identifier,value:e,selected:t},bubbles:!0,composed:!0}))}getItemClass(e){return e?`xima-calendar-filter__checkbox-appearance--${e}`:""}hasAppearance(){return this.items.some(e=>!!(e.appearance||e.marker))}};customElements.define("xima-calendar-filter-checkbox-list",w);import{html as b,LitElement as J,nothing as v}from"lit";function k(i){let r=i.getFullYear(),e=String(i.getMonth()+1).padStart(2,"0"),t=String(i.getDate()).padStart(2,"0");return`${r}-${e}-${t}`}function R(i){let r=/^(\d{4})-(\d{2})-(\d{2})$/.exec(i);return r?new Date(Number(r[1]),Number(r[2])-1,Number(r[3])):new Date(i)}var u={mainDateChange:"xima-calendar-main-date-change",navigate:"xima-calendar-mini-calendar-navigate",dateChange:"xima-calendar-mini-calendar-date-change",ready:"xima-calendar-mini-calendar-ready"};var V={sunday:0,monday:1,tuesday:2,wednesday:3,thursday:4,friday:5,saturday:6},U=i=>V[i.trim().toLowerCase()]??V.monday,g=(i,r)=>(i.getDay()-r+7)%7;var A=3,G=5,_=class extends J{constructor(){super(...arguments);this.firstDay="monday";this.labels=null;this.displayedMonth=this.startOfMonth(new Date);this.mainViewType="";this.mainViewDate=this.startOfDay(new Date);this.handleMainCalendarDateChange=e=>{let t=e.detail,a=t?.date;if(!a)return;let s=R(a);Number.isNaN(s.getTime())||(this.displayedMonth=this.startOfMonth(s),this.mainViewDate=this.startOfDay(s),this.mainViewType=t?.viewType??"",this.requestUpdate())}}static{this.properties={firstDay:{attribute:!1},labels:{attribute:!1}}}get topWindow(){return window.top??window}connectedCallback(){super.connectedCallback(),this.topWindow.addEventListener(u.mainDateChange,this.handleMainCalendarDateChange),this.topWindow.dispatchEvent(new CustomEvent(u.ready))}disconnectedCallback(){this.topWindow.removeEventListener(u.mainDateChange,this.handleMainCalendarDateChange),super.disconnectedCallback()}createRenderRoot(){return this}render(){let e=this.getLocale(),t=new Intl.DateTimeFormat(e,{month:"long"}).format(this.displayedMonth);return b`
      <div class="xima-calendar-filter__mini-calendar-header">
        <button
          type="button"
          class="xima-calendar-filter__mini-calendar-navigation"
          aria-label=${this.labels?.previousMonth??v}
          @click=${()=>this.changeMonth(-1)}
        >‹</button>
        <div class="xima-calendar-filter__mini-calendar-title">
          <h3>${t}</h3>
          <span class="xima-calendar-filter__mini-calendar-year-select">
            <select
              class="xima-calendar-filter__mini-calendar-year"
              name="calendar-year"
              aria-label=${this.labels?.selectYear??v}
              value=${String(this.displayedMonth.getFullYear())}
              @change=${a=>this.changeYear(a)}
            >
              ${this.getYearOptions().map(a=>b`
                <option
                  value=${a}
                  ?selected=${a===this.displayedMonth.getFullYear()}
                >${a}</option>
              `)}
            </select>
          </span>
        </div>
        <button
          type="button"
          class="xima-calendar-filter__mini-calendar-navigation"
          aria-label=${this.labels?.nextMonth??v}
          @click=${()=>this.changeMonth(1)}
        >›</button>
      </div>

      <div class="xima-calendar-filter__mini-calendar-weekdays" aria-hidden="true">
        ${this.getWeekdays(e).map(a=>b`<span>${a}</span>`)}
      </div>

      <div class="xima-calendar-filter__mini-calendar-grid">
        ${this.getDays().map(a=>b`
          <button
            type="button"
            class=${this.getDayClass(a)}
            aria-current=${a.isToday?"date":v}
            aria-label=${this.getDateLabel(a.date,e)}
            @click=${()=>this.selectDate(a.date)}
          >${a.day}</button>
        `)}
      </div>
    `}getLocale(){return window.top.TYPO3?.settings?.ximaCalendar?.locale??document.documentElement.lang??navigator.language}getFirstDay(){return U(this.firstDay)}getWeekdays(e){let t=new Intl.DateTimeFormat(e,{weekday:"short"}),a=new Date(2024,0,1);return a.setDate(a.getDate()-g(a,this.getFirstDay())),Array.from({length:7},(s,l)=>t.format(new Date(a.getFullYear(),a.getMonth(),a.getDate()+l)).charAt(0).toUpperCase())}getYearOptions(){let e=new Date().getFullYear();return Array.from({length:A+G+1},(t,a)=>e-A+a)}getDays(){let e=this.startOfMonth(this.displayedMonth),t=g(e,this.getFirstDay()),a=new Date(e.getFullYear(),e.getMonth()+1,0).getDate(),s=Math.ceil((t+a)/7),l=this.startOfDay(new Date);return Array.from({length:s*7},(n,c)=>{let o=new Date(e);return o.setDate(e.getDate()+c-t),{date:o,day:o.getDate(),isCurrentMonth:o.getMonth()===this.displayedMonth.getMonth(),isToday:this.isSameDay(o,l),isInDisplayedWeek:this.mainViewType==="timeGridWeek"&&this.isSameDay(this.startOfMiniWeek(o),this.startOfMiniWeek(this.mainViewDate))}})}getDayClass(e){return["xima-calendar-filter__mini-calendar-day",e.isCurrentMonth?"":"xima-calendar-filter__mini-calendar-day--outside",e.isToday?"xima-calendar-filter__mini-calendar-day--today":"",e.isInDisplayedWeek?"xima-calendar-filter__mini-calendar-day--current-week":""].filter(Boolean).join(" ")}getDateLabel(e,t){return new Intl.DateTimeFormat(t,{dateStyle:"full"}).format(e)}changeMonth(e){let t=new Date(this.displayedMonth.getFullYear(),this.displayedMonth.getMonth()+e,1);this.navigateToMonth(t,e)}changeYear(e){let t=Number(e.target.value);if(!Number.isInteger(t))return;let a=t<this.displayedMonth.getFullYear()?-1:1;this.navigateToMonth(new Date(t,this.displayedMonth.getMonth(),1),a)}navigateToMonth(e,t){this.displayedMonth=this.startOfMonth(e),this.mainViewDate=this.startOfDay(e),this.requestUpdate(),this.topWindow.dispatchEvent(new CustomEvent(u.navigate,{detail:{direction:t<0?"prev":"next",date:e.toISOString()}}))}selectDate(e){let t=this.startOfDay(e);this.displayedMonth=this.startOfMonth(e),this.mainViewDate=t,this.dispatchEvent(new CustomEvent("mini-calendar-date-change",{bubbles:!0,composed:!0,detail:{date:k(this.startOfDay(e))}})),this.topWindow.dispatchEvent(new CustomEvent(u.dateChange,{detail:{date:k(this.startOfDay(e))}})),this.requestUpdate()}startOfMonth(e){return new Date(e.getFullYear(),e.getMonth(),1)}startOfDay(e){return new Date(e.getFullYear(),e.getMonth(),e.getDate())}startOfMiniWeek(e){let t=this.startOfDay(e),a=g(t,this.getFirstDay());return t.setDate(t.getDate()-a),t}isSameDay(e,t){return e.getFullYear()===t.getFullYear()&&e.getMonth()===t.getMonth()&&e.getDate()===t.getDate()}};customElements.define("xima-calendar-filter-mini-calendar",_);import X from"@typo3/core/ajax/ajax-request.js";var y=class{constructor(r){this.url=r;this.saveQueue=Promise.resolve()}save(r){let e={sections:{...r.sections},checkboxLists:Object.fromEntries(Object.entries(r.checkboxLists).map(([t,a])=>[t,[...a]])),trees:Object.fromEntries(Object.entries(r.trees).map(([t,a])=>[t,{activeItems:[...a.activeItems],expandedItems:{...a.expandedItems}}]))};this.saveQueue=this.saveQueue.catch(()=>{}).then(async()=>{try{await(await new X(this.url).post(JSON.stringify(e),{headers:{"Content-Type":"application/json"}})).resolve()}catch(t){console.error("Calendar filter state could not be saved",t)}})}};import Z from"@typo3/core/ajax/ajax-request.js";async function P(i){return(await new Z(i).get()).resolve()}function W(i){if(!i||typeof i!="object")return!1;let r=i,e=r.filters,t=r.filterColors,a=r.firstDay,s=r.appointmentSearchUrl,l=r.colorSource,n=r.state,c=r.labels;if(r.success!==!0||!e||typeof e!="object"||!t||typeof t!="object"||typeof a!="string"||typeof s!="string"||typeof l!="string"||!n||typeof n!="object"||!c||typeof c!="object")return!1;let o=n;return!!e&&typeof e=="object"&&!!t&&typeof t=="object"&&typeof l=="string"&&!!o.checkboxLists&&typeof o.checkboxLists=="object"&&!!o.trees&&typeof o.trees=="object"&&!!o.sections&&typeof o.sections=="object"}function N(i,r){let{identifier:e,value:t,selected:a}=r;return{...i,checkboxLists:{...i.checkboxLists,[e]:a?[...new Set([...i.checkboxLists[e]??[],t])]:(i.checkboxLists[e]??[]).filter(s=>s!==t)}}}function j(i,r){return{...i,trees:{...i.trees,[r.identifier]:{activeItems:[...r.activeItems],expandedItems:{...r.expandedItems}}}}}function Y(i){let r=Object.fromEntries(Object.entries(i.trees).map(([e,t])=>[e,[...t.activeItems]]));return Object.entries(i.checkboxLists).forEach(([e,t])=>{r[e]=[...t]}),{filters:r}}var te="xima-calendar-filter-element",$=class extends ee{constructor(){super(...arguments);this.filterConfiguration=null;this.appointmentSearchUrl="";this.filterColors={};this.firstDay="monday";this.colorSource="";this.filterState=null;this.filterLabels=null;this.filterLoadError=!1;this.filterStatePersistence=null}connectedCallback(){super.connectedCallback();let e=window.top,t=e.TYPO3?.settings?.ajaxUrls?.xima_calendar_filter_state??e.TYPO3?.settings?.ximaCalendar?.filterStateUrl;t&&(this.filterStatePersistence=new y(t)),this.loadFilterConfiguration()}createRenderRoot(){return this}render(){return C`
      <link rel="stylesheet" href="${new URL("../../Css/calendar-filter.css",import.meta.url).href}">

      <div class="xima-calendar-filter">
        <xima-calendar-filter-toolbar
          .labels=${this.filterLabels}
          .appointmentSearchUrl=${this.appointmentSearchUrl}
        ></xima-calendar-filter-toolbar>

        <div class="xima-calendar-filter__body">
          ${this.filterConfiguration===null?x:Object.values(this.filterConfiguration).map(e=>this.renderFilter(e))}
        </div>

        ${this.filterLabels===null?x:C`
          <section
            class="xima-calendar-filter__mini-calendar"
            aria-label=${this.filterLabels.miniCalendar}
          >
            <xima-calendar-filter-mini-calendar
              .firstDay=${this.firstDay}
              .labels=${this.filterLabels}
            ></xima-calendar-filter-mini-calendar>
          </section>
        `}
      </div>
    `}renderTreeFilter(e){if(e.items.length===0)return x;let t=this.filterState?.trees[e.identifier]??{activeItems:[],expandedItems:{}},a=e.supportsColorCoding&&e.identifier===this.colorSource,s=e.items.map(l=>{let n=a&&!l.hasOwnEntries&&!this.filterColors[e.identifier]?.[String(l.value)];return{...l,color:a&&!n?E(e.identifier,l.value,this.filterColors):void 0,neutral:n}});return C`
      <section class="xima-calendar-filter__section">
        <details
          .open=${this.filterState?.sections[e.identifier]??!0}
          @toggle=${l=>this.handleSectionToggle(e.identifier,l)}
        >
          <summary>
            <span class="xima-calendar-filter__section-toggle" aria-hidden="true"></span>
            <h3>${e.title}</h3>
          </summary>

          <xima-calendar-filter-tree
            .identifier=${e.identifier}
            .treeTitle=${e.title}
            .actionLabels=${this.filterLabels}
            .items=${s}
            .activeItems=${t.activeItems}
            .expandedItems=${t.expandedItems}
            @tree-state-change=${this.handleTreeStateChange}
          ></xima-calendar-filter-tree>
        </details>
      </section>
    `}renderFilter(e){return e.type==="tree"?this.renderTreeFilter(e):this.renderCheckboxListFilter(e)}handleTreeStateChange(e){this.filterState!==null&&this.updateFilterState(t=>j(t,e.detail))}renderCheckboxListFilter(e){if(e.items.length===0)return x;let t=this.filterState?.checkboxLists[e.identifier]??[];return C`
      <section class="xima-calendar-filter__section">
        <details
          .open=${this.filterState?.sections[e.identifier]??!0}
          @toggle=${a=>this.handleSectionToggle(e.identifier,a)}
        >
          <summary>
            <span class="xima-calendar-filter__section-toggle" aria-hidden="true"></span>
            <h3>${e.title}</h3>
          </summary>
          <xima-calendar-filter-checkbox-list
            .identifier=${e.identifier}
            .items=${e.items}
            .activeItems=${t}
            @checkbox-list-change=${this.handleCheckboxListChange}
          ></xima-calendar-filter-checkbox-list>
        </details>
      </section>
    `}async loadFilterConfiguration(){let e=window.top,t=e.TYPO3?.settings?.ajaxUrls?.xima_calendar_filter_options??e.TYPO3?.settings?.ximaCalendar?.filterOptionsUrl;if(!t){console.error("Calendar filter URL is not available"),this.filterLoadError=!0,this.requestUpdate();return}try{let a=await P(t);if(!W(a))throw new Error("Filter configuration could not be loaded");this.filterConfiguration=a.filters,this.filterColors=a.filterColors,this.firstDay=a.firstDay,this.appointmentSearchUrl=a.appointmentSearchUrl,this.colorSource=a.colorSource,this.filterState=a.state,this.filterLabels=a.labels,this.publishFilterConfiguration(),this.publishFilterState()}catch(a){console.error("Calendar filter configuration could not be loaded",a),this.filterLoadError=!0}this.requestUpdate()}handleCheckboxListChange(e){this.filterState!==null&&this.updateFilterState(t=>N(t,e.detail))}handleSectionToggle(e,t){let a=t.currentTarget;!(a instanceof HTMLDetailsElement)||this.filterState===null||this.updateFilterState(s=>({...s,sections:{...s.sections,[e]:a.open}}))}publishFilterConfiguration(){if(this.filterConfiguration===null)return;let e=window.top;e.ximaCalendarFilterConfiguration=this.filterConfiguration,e.dispatchEvent(new CustomEvent("xima-calendar-filter-configuration-loaded",{bubbles:!0,composed:!0,detail:this.filterConfiguration}))}publishFilterState(){if(this.filterState===null)return;let e=Y(this.filterState),t=window.top;t.ximaCalendarFilterState=e,t.dispatchEvent(new CustomEvent("xima-calendar-filter-changed",{bubbles:!0,composed:!0,detail:e}))}dispatchFilterChange(){this.publishFilterState(),this.requestUpdate(),this.filterState!==null&&this.filterStatePersistence?.save(this.filterState)}updateFilterState(e){this.filterState!==null&&(this.filterState=e(this.filterState),this.dispatchFilterChange())}};customElements.define(te,$);export{$ as CalendarFilterElement,te as navigationComponentName};
