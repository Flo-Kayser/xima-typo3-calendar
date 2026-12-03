import type {Calendar} from '@event-calendar/core';
import {formatLocalCalendarDate} from '../Filter/Services/calendar-date-utils';
import type {CalendarAppointmentSearchSelection} from '../Filter/calendar-filter-state';
import type {CalendarEventData} from '../Rendering/calendar-event-data';
import type {CalendarListScrollController} from './calendar-list-scroll-controller';

type CalendarAppointmentSearchOptions = {
    calendar: Calendar;
    container: HTMLElement;
    listScrollController: CalendarListScrollController;
    timeSlotMinutes: number;
};

export type CalendarAppointmentSearchController = {
    eventDidMount: (event: CalendarEventData, element: HTMLElement) => void;
    handleSelection: (event: Event) => void;
    destroy: () => void;
};

const SEARCH_TARGET_CLASS = 'xima-calendar-event--search-target';
const SEARCH_HIGHLIGHT_DURATION = 2500;
const SEARCH_RETRY_LIMIT = 20;

export const createCalendarAppointmentSearchController = ({
    calendar,
    container,
    listScrollController,
    timeSlotMinutes,
}: CalendarAppointmentSearchOptions): CalendarAppointmentSearchController => {
    let destroyed = false;
    let pendingAppointmentId: string | null = null;
    let highlightedElement: HTMLElement | null = null;
    let highlightTimeout: number | null = null;

    const isVisible = (element: HTMLElement): boolean => {
        const style = window.getComputedStyle(element);

        return style.display !== 'none'
            && style.visibility !== 'hidden'
            && element.getClientRects().length > 0;
    };

    const findTarget = (eventId: string, fallback: HTMLElement): HTMLElement => {
        const matchingElements = Array.from(
            container.querySelectorAll<HTMLElement>('[data-xima-event-id]'),
        ).filter(element => (
            element.dataset.ximaEventId === eventId
            && !element.classList.contains('xima-calendar-list__multi-day-source')
        ));

        return matchingElements.find(isVisible)
            ?? matchingElements[0]
            ?? fallback;
    };

    const openMorePopup = (event: CalendarEventData): boolean => {
        if (calendar.getView().type !== 'dayGridMonth' || !event.start) {
            return false;
        }

        if (container.querySelector('.ec-popup')) {
            return true;
        }

        const eventStart = new Date(event.start);
        if (Number.isNaN(eventStart.getTime())) {
            return false;
        }

        const day = Array.from(container.querySelectorAll<HTMLElement>('.ec-day'))
            .find(dayElement => dayElement.querySelector(
                `time[datetime="${formatLocalCalendarDate(eventStart)}"]`,
            ));
        const moreLink = day?.querySelector<HTMLElement>('[aria-haspopup="dialog"]');
        if (!moreLink) {
            return false;
        }

        moreLink.click();
        return true;
    };

    const scrollTarget = (element: HTMLElement): void => {
        const viewType = calendar.getView().type;

        if (viewType === 'timeGridWeek') {
            const scrollContainer = container.querySelector<HTMLElement>('.ec-time-grid .ec-main');
            if (scrollContainer?.contains(element)) {
                const eventTop = element.getBoundingClientRect().top
                    - scrollContainer.getBoundingClientRect().top
                    + scrollContainer.scrollTop;
                const slot = scrollContainer.querySelector<HTMLElement>('.ec-slot');
                const slotHeight = slot?.getBoundingClientRect().height
                    ?? Number.parseFloat(getComputedStyle(scrollContainer).getPropertyValue('--ec-slot-height'));
                const leadHeight = Number.isFinite(slotHeight)
                    ? slotHeight * (30 / timeSlotMinutes)
                    : 0;

                scrollContainer.scrollTo({
                    top: Math.max(0, eventTop - leadHeight),
                    behavior: 'smooth',
                });
                return;
            }
        }

        if (viewType.startsWith('list')) {
            const scrollContainer = container.querySelector<HTMLElement>('.ec-list.ec-main');
            if (scrollContainer?.contains(element)) {
                window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
                    if (!scrollContainer.contains(element)) {
                        return;
                    }

                    const dayHeadHeight = element.closest('.ec-day')
                        ?.querySelector<HTMLElement>('.ec-day-head')?.offsetHeight ?? 0;
                    const targetTop = element.getBoundingClientRect().top
                        - scrollContainer.getBoundingClientRect().top
                        + scrollContainer.scrollTop;

                    scrollContainer.scrollTo({
                        top: Math.max(0, targetTop - dayHeadHeight - 4),
                        behavior: 'smooth',
                    });
                }));
                return;
            }
        }

        element.scrollIntoView({behavior: 'smooth', block: 'center', inline: 'nearest'});
    };

    const highlightTarget = (element: HTMLElement): void => {
        highlightedElement?.classList.remove(SEARCH_TARGET_CLASS);
        element.classList.add(SEARCH_TARGET_CLASS);
        highlightedElement = element;
        scrollTarget(element);

        if (highlightTimeout !== null) {
            window.clearTimeout(highlightTimeout);
        }
        highlightTimeout = window.setTimeout(() => {
            element.classList.remove(SEARCH_TARGET_CLASS);
            if (highlightedElement === element) {
                highlightedElement = null;
            }
            highlightTimeout = null;
        }, SEARCH_HIGHLIGHT_DURATION);
    };

    const focusPendingAppointment = (
        event: CalendarEventData,
        element: HTMLElement,
        retry = 0,
    ): void => {
        if (
            destroyed
            || pendingAppointmentId === null
            || event.id === undefined
            || String(event.id) !== pendingAppointmentId
        ) {
            return;
        }

        if (calendar.getView().type === 'dayGridMonth' && retry < 2) {
            window.requestAnimationFrame(() => {
                focusPendingAppointment(event, element, retry + 1);
            });
            return;
        }

        const target = findTarget(String(event.id), element);
        if (!isVisible(target)) {
            openMorePopup(event);
            if (retry < SEARCH_RETRY_LIMIT) {
                window.requestAnimationFrame(() => {
                    focusPendingAppointment(event, element, retry + 1);
                });
                return;
            }

            pendingAppointmentId = null;
            return;
        }

        pendingAppointmentId = null;
        highlightTarget(target);
    };

    const handleSelection = (event: Event): void => {
        const selection = (event as CustomEvent<CalendarAppointmentSearchSelection>).detail;
        if (!selection || selection.id === undefined) {
            return;
        }

        pendingAppointmentId = String(selection.id);
        const start = selection.start instanceof Date
            ? selection.start
            : selection.start ? new Date(selection.start) : null;

        if (start && !Number.isNaN(start.getTime())) {
            if (calendar.getView().type.startsWith('list')) {
                listScrollController.scrollToDate(start);
            }
            calendar.gotoDate(start);
        }

        const element = Array.from(
            container.querySelectorAll<HTMLElement>('[data-xima-event-id]'),
        ).find(candidate => candidate.dataset.ximaEventId === pendingAppointmentId);
        const calendarEvent = calendar.getEventById(String(selection.id));

        if (element && calendarEvent) {
            focusPendingAppointment(calendarEvent, element);
        }
    };

    return {
        eventDidMount: (event, element): void => {
            focusPendingAppointment(event, element);
        },
        handleSelection,
        destroy: (): void => {
            destroyed = true;
            pendingAppointmentId = null;
            if (highlightTimeout !== null) {
                window.clearTimeout(highlightTimeout);
                highlightTimeout = null;
            }
            highlightedElement?.classList.remove(SEARCH_TARGET_CLASS);
            highlightedElement = null;
        },
    };
};
