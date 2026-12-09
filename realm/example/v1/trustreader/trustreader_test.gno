package trustreader

import (
	"strings"
	"testing"

	"gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2"
	"gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/ring/v1"
)

const (
	alice = address("g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5")
	bob   = address("g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t")
	path  = "gno.land/r/test/reader1"
)

func TestReadsVouchesFromPulseV2(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewCodeRealm(path))
	ring.Join(cross(cur), "Reader")

	testing.SetRealm(testing.NewUserRealm(alice))
	pulse.Vouch(cross(cur), path, "good work")
	testing.SetRealm(testing.NewUserRealm(bob))
	pulse.Vouch(cross(cur), path, "")

	if Count(path) != 2 {
		t.Fatalf("expected 2 vouches, got %d", Count(path))
	}
	all := All(path)
	if len(all) != 2 {
		t.Fatalf("expected 2 parsed vouches, got %d", len(all))
	}
	if all[0].Voter != alice.String() || all[0].Note != "good work" {
		t.Fatalf("first vouch is wrong: %v", all[0])
	}
	if all[1].Voter != bob.String() || all[1].Note != "" {
		t.Fatalf("second vouch is wrong: %v", all[1])
	}
	if Alive(path) {
		t.Fatal("a realm that never checked in must not be alive")
	}
	if !strings.Contains(Render(path), "Vouches received: 2") {
		t.Fatalf("page is wrong: %s", Render(path))
	}
}

func TestUnknownPathReadsAsEmpty(t *testing.T) {
	if Count("gno.land/r/test/nobody") != 0 {
		t.Fatal("a path that is not in the loop has no vouches")
	}
	if len(All("gno.land/r/test/nobody")) != 0 {
		t.Fatal("a path that is not in the loop has no vouch lines")
	}
}

func TestParseKeepsTabsInNotes(t *testing.T) {
	v, ok := parse("g1abc\tone\ttwo\t1700000000")
	if !ok || v.Note != "one two" || v.At != 1700000000 {
		t.Fatalf("parse is wrong: %v %v", v, ok)
	}
	if _, ok := parse("not a vouch line"); ok {
		t.Fatal("a bad line must be skipped")
	}
}
