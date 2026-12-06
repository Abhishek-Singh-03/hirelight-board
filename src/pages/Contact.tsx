import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePageSEO } from "@/lib/seo";

const Contact = () => {
  usePageSEO({
    title: "Contact & Support — GoJobWise",
    description:
      "Get in touch with the GoJobWise team for job posting inquiries, technical support, partnership questions, and feedback.",
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message sent",
      description: "Thank you for contacting us. We will respond within 1 business day.",
    });
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <AppShell
      title="Contact & Support"
      subtitle="Reach out to our team for partnerships, employer inquiries, or candidate assistance"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Quick Answers */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Frequently Asked Questions</h2>
              <div className="space-y-3.5 text-sm">
                <div>
                  <h3 className="font-medium text-slate-900 text-xs">
                    How often are jobs updated?
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Listings are synced multiple times daily from verified employers and partner
                    career pages.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <h3 className="font-medium text-slate-900 text-xs">
                    Is GoJobWise free for job seekers?
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Yes. Job search, application tracking, salary insights, and AI Job Agent resume
                    evaluation (using your own BYOK key) are available to every user.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Send us a Message</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tell us how we can assist with your job search or hiring workflow.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Your full name"
                    required
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Email *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="you@example.com"
                    required
                    className="h-10 bg-slate-50/70 border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Subject *
                </label>
                <Input
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="How can we help?"
                  required
                  className="h-10 bg-slate-50/70 border-slate-200"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Message *
                </label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Share relevant details about your question or inquiry..."
                  rows={5}
                  required
                  className="bg-slate-50/70 border-slate-200 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  <Send className="h-4 w-4 mr-2" /> Send Message
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </AppShell>
  );
};

export default Contact;
