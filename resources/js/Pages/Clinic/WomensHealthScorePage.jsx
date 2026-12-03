import React from 'react';
import ClinicLayout from '@/Layouts/ClinicLayout';
import { Head } from '@inertiajs/react';
import WomensHealthScore from '@/Components/WomensHealth/WomensHealthScore';

export default function WomensHealthScorePage({ clinic, questions, assessment }) {
    return (
        <ClinicLayout clinic={clinic}>
            <Head title={`🌸 مؤشر الوعي والعناية بصحة المرأة - ${clinic?.name}`} />

            <div className="py-12 md:py-20 bg-gradient-to-b from-slate-50 via-rose-50/20 to-slate-50 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <WomensHealthScore
                        clinic={clinic}
                        initialQuestions={questions}
                        initialAssessment={assessment}
                    />
                </div>
            </div>
        </ClinicLayout>
    );
}
