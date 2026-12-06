import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { CourseItem } from '../types/content';

import webDevImg from '../assets/images/course_web_development_1796581929328.jpg';
import pythonImg from '../assets/images/course_python_programming_1796581928823.jpg';
import fullStackImg from '../assets/images/course_full_stack_1796581929319.jpg';
import fundamentalsImg from '../assets/images/course_computer_fundamentals_1796581929484.jpg';
import msOfficeImg from '../assets/images/course_ms_office_1796581932425.jpg';

interface CourseCardProps {
  course: CourseItem;
}

const COURSE_IMAGE_MAP: Record<string, string> = {
  'web-development': webDevImg,
  'python-programming': pythonImg,
  'full-stack-development': fullStackImg,
  'computer-fundamentals': fundamentalsImg,
  'ms-office': msOfficeImg,
};

function getCourseImage(course: CourseItem): string | null {
  if (COURSE_IMAGE_MAP[course.slug]) {
    return COURSE_IMAGE_MAP[course.slug];
  }
  const cat = course.category.toLowerCase();
  if (cat.includes('python')) return pythonImg;
  if (cat.includes('full stack')) return fullStackImg;
  if (cat.includes('web')) return webDevImg;
  if (cat.includes('office')) return msOfficeImg;
  if (cat.includes('fundamental')) return fundamentalsImg;
  return webDevImg;
}

export function CourseCard({ course }: CourseCardProps) {
  const [imgError, setImgError] = useState(false);
  const imageSrc = getCourseImage(course);

  return (
    <article className="g-card g-card-hover group flex flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div>
        <Link
          to={`/courses/${course.slug}`}
          className="block overflow-hidden rounded-xl border border-[#DADCE0] bg-[#F8FAFD]"
          aria-label={`View ${course.title} details`}
        >
          {imageSrc && !imgError ? (
            <img
              src={imageSrc}
              alt={`${course.title} illustration`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 bg-[#E8F0FE] text-[#174EA6]">
              <BookOpen className="h-7 w-7 text-[#4285F4]" />
              <span className="text-xs font-medium">{course.category}</span>
            </div>
          )}
        </Link>

        <div className="mt-4 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-[#4285F4]">{course.category}</span>
          <span className="text-[#5F6368]">{course.level}</span>
        </div>

        <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#202124]">
          <Link
            to={`/courses/${course.slug}`}
            className="hover:text-[#4285F4] transition-colors"
          >
            {course.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
          {course.shortDescription}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#DADCE0] pt-3.5 text-xs">
          <div>
            <span className="block text-[#5F6368]">Duration</span>
            <span className="mt-0.5 block font-medium text-[#202124]">
              {course.duration ?? 'Details coming soon'}
            </span>
          </div>
          <div>
            <span className="block text-[#5F6368]">Fee</span>
            <span className="mt-0.5 block font-medium text-[#202124]">
              {course.fee ?? 'Contact for details'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DADCE0] pt-4">
        <Link
          to={`/courses/${course.slug}`}
          className="text-xs font-semibold text-[#174EA6] hover:text-[#4285F4] transition-colors whitespace-nowrap shrink-0"
        >
          Course Details
        </Link>
        <Link
          to={`/contact?inquiry=course&course=${course.slug}`}
          className="g-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <span>Enrol / Inquire</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
