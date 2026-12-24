import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Mail, MessageCircle, HelpCircle, Bug, Lightbulb, Send } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const SUPPORT_EMAIL = "info@pen-technologies.com";

const Contact = () => {
  const seoConfig = {
    title: "Contact Us - Toolzaply | Get in Touch",
    description:
      "Contact Toolzaply for support, feedback, bug reports, or feature requests. We're here to help improve your experience.",
    keywords: [
      "contact toolzaply",
      "support",
      "feedback",
      "bug report",
      "feature request",
      "help",
    ],
    canonical: "https://toolzaply.com/contact",
  };

  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: "", subject: "", message: "" });

  /**
   * The site has no backend, so the form opens the visitor's own email app
   * with the message filled in. It must not claim the message was sent: only
   * the visitor's email app knows that.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `${formData.message}\n\n${formData.name}`;
    window.location.href =
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(formData.subject)}` +
      `&body=${encodeURIComponent(body)}`;
    toast({
      title: "Opening your email app",
      description: `Press send there to finish. If nothing opened, write to ${SUPPORT_EMAIL}.`,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <>
      <SEOHead config={seoConfig} />

      <div className="min-h-screen bg-gradient-subtle flex flex-col">
        <Header />

        <div className="flex-1 container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-12">
              <Mail className="h-16 w-16 text-primary mx-auto mb-4" />
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Contact Us</h1>
              <p className="text-xl text-muted-foreground">
                Report a bug, suggest a feature, or ask a question about any tool.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
              {/* Contact Form */}
              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle>Send a Message</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <div>
                        <label
                          htmlFor="name"
                          className="block text-sm font-medium text-foreground mb-2"
                        >
                          Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          placeholder="Your name"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-sm font-medium text-foreground mb-2"
                      >
                        Subject <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder="What's this about?"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-sm font-medium text-foreground mb-2"
                      >
                        Message <span className="text-destructive">*</span>
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        placeholder="Tell us more about your question, feedback, or issue..."
                        rows={6}
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      <Send className="h-4 w-4 mr-2" />
                      Write in your email app
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Info Side */}
              <div className="space-y-6">
                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5 text-primary" />
                      Direct Email
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-2">
                      Prefer to write directly? Email us at:
                    </p>
                    <a
                      href="mailto:info@pen-technologies.com"
                      className="text-primary font-medium hover:underline"
                    >
                      info@pen-technologies.com
                    </a>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HelpCircle className="h-6 w-6 text-primary" />
                      Common Questions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        Are the tools really free?
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Yes — all tools are completely free with no hidden costs or limits.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">Is my data safe?</h4>
                      <p className="text-sm text-muted-foreground">
                        Absolutely. All processing happens locally in your browser. Your files
                        never leave your device.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">
                        Can I use tools for commercial purposes?
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Yes, you're free to use our tools for both personal and commercial projects.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardHeader>
                    <CardTitle>What to Contact Us About</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Bug className="h-5 w-5 text-red-500 flex-shrink-0" />
                        <span className="text-sm">Bug reports and technical issues</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Lightbulb className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                        <span className="text-sm">Feature requests and suggestions</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <MessageCircle className="h-5 w-5 text-blue-500 flex-shrink-0" />
                        <span className="text-sm">General feedback and questions</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <HelpCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-sm">Help with using specific tools</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-primary/5">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <h4 className="font-semibold text-foreground mb-2">Reporting a Bug</h4>
                      <p className="text-sm text-muted-foreground">
                        For a bug report, tell us which tool, browser and file type you used. Please do not attach private documents.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default Contact;
